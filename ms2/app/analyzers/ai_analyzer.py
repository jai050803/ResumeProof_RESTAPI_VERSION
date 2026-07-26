import json
import re
from groq import Groq
from app.config import settings
from app.utils.logger import get_logger
from app.analyzers.github_analyzer import fetch_deep_repo_details

logger = get_logger("ai_analyzer")

_groq_call_count = 0

def get_groq_client():
    return Groq(api_key=settings.groq_api_key)

def clean_json_response(text: str) -> str:
    text = text.strip()
    match = re.search(r'```json\s*([\s\S]*?)\s*```', text)
    if match:
        return match.group(1).strip()
    match_plain = re.search(r'```\s*([\s\S]*?)\s*```', text)
    if match_plain:
        return match_plain.group(1).strip()
    return text

def perform_ai_verification(resume_claims: dict, raw_github_data: dict) -> dict:
    """
    Performs AI verification using Groq llama3-70b-8192 in two stages:
    1. Semantic Matching of projects to repos.
    2. Deep Fetch and Analysis for matched repos only.
    """
    global _groq_call_count
    client = get_groq_client()
    
    # Extract needed info from raw_github_data
    github_username = raw_github_data.get("username", "")
    repos_found = raw_github_data.get("public_repos", 0)
    account_age = raw_github_data.get("account_age_days", 0)
    total_commits = raw_github_data.get("total_commits", 0)
    pinned_repos = raw_github_data.get("pinned_repos", [])
    
    # All original and fork repos (up to 50) for comprehensive semantic matching
    all_repos = raw_github_data.get("repos", [])
    repos_formatted = []
    for r in all_repos:
        repos_formatted.append({
            "name": r.get("name"),
            "full_name": r.get("full_name"),
            "description": r.get("description"),
            "topics": r.get("topics", []),
            "languages": list(r.get("languages", {}).keys()),
            "is_fork": r.get("is_fork"),
            "commit_count": r.get("commit_count")
        })
        
    quality = raw_github_data.get("qualitySignals", {})
    languages_by_depth = quality.get("languagesByDepth", [])
    langs_formatted = [f"Lang: {l['language']} {l['totalBytes']/1024:.1f}k bytes across {l['repoCount']} repos" for l in languages_by_depth[:5]]

    # ---------------------------------------------------------
    # STAGE 1: SEMANTIC MATCHING
    # ---------------------------------------------------------
    matching_prompt = f"""
You are a project matching engine. Given a candidate's resume claims and their fetched GitHub repositories, match each claimed project to a repository if one exists.

RESUME CLAIMS:
{json.dumps(resume_claims, indent=2) if resume_claims else "{}"}

GITHUB REPOS FOR MATCHING:
{json.dumps(repos_formatted, indent=2)}

INSTRUCTIONS:
The formal resume project names (e.g., "1D-CNN Faculty Inspection") often do NOT exactly match shorthand GitHub repo names (e.g., "faculty-inspection-cnn"). You MUST use semantic meaning, repository descriptions, and topics/technologies to find the best matching repository.

Return ONLY a JSON array mapping each claimed project to the matched repo's `full_name` (or null if not found).
Example shape:
[
  {{ "claimedProject": "1D-CNN Faculty Inspection", "matchedRepoFullName": "user/faculty-inspection-cnn" }}
]
"""
    _groq_call_count += 1
    logger.info(f"Groq API Call Count: {_groq_call_count} (Stage 1)")
    
    try:
        match_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You only output raw JSON arrays."},
                {"role": "user", "content": matching_prompt}
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.0
        )
        match_text = clean_json_response(match_completion.choices[0].message.content)
        matching_results = json.loads(match_text)
    except Exception as e:
        logger.error(f"Error in Stage 1 AI matching: {e}")
        matching_results = []

    # ---------------------------------------------------------
    # STAGE 2: DEEP FETCH
    # ---------------------------------------------------------
    deep_repo_data = {}
    for m in matching_results:
        full_name = m.get("matchedRepoFullName")
        if full_name and full_name not in deep_repo_data:
            deep_repo_data[full_name] = fetch_deep_repo_details(github_username, full_name)

    # ---------------------------------------------------------
    # STAGE 3: DEEP ANALYSIS
    # ---------------------------------------------------------
    analysis_prompt = f"""
You are a technical resume verification engine. You must evaluate the candidate's actual work based on deep GitHub data.

RESUME CLAIMS:
{json.dumps(resume_claims, indent=2) if resume_claims else "{}"}

GITHUB DATA:
- Username: {github_username}
- Public repos: {repos_found}, Account age: {account_age} days
- Pinned repos: {json.dumps(pinned_repos, indent=2)}
- Total commits: {total_commits}

GITHUB QUALITY SIGNALS:
- Account age: {account_age} days
- Contribution pattern: {quality.get("contributionPattern", "unknown")}
- Original repos: {quality.get("originalCount", 0)} / Forks: {quality.get("forkCount", 0)}
- Account authenticity score: {quality.get("accountAuthenticityScore", 0)}/100

DEEP REPO DETAILS (For Matched Projects):
{json.dumps(deep_repo_data, indent=2)}

MATCHING RESULTS FROM PREVIOUS STAGE:
{json.dumps(matching_results, indent=2)}

CRITICAL INSTRUCTIONS:
Step 1 — Assess development authenticity
Look at the commit timeline span. If the span is less than 2 days and there are fewer than 5 commits, this is almost certainly a single-session upload — either a tutorial clone, a downloaded boilerplate, or AI-generated code dumped into a repo. The commit messages in this case will typically be generic: "first commit", "add files", "initial upload", "update README". If you see this pattern, say so directly. Do not give benefit of the doubt.
If the span is between 2 and 14 days, this is a short burst.
If the span is 14 to 30 days, this is a multi-week project.
If the span is more than 30 days, this is sustained development.

Step 2 — Assess tech stack honesty
Look at the dependency files fetched. Compare what is actually listed as a dependency against what the candidate claimed. If the dependency files actively show a different stack than what was claimed, that is a contradiction. Do not infer confirmed stack from language byte percentages alone.

Step 3 — Assess the candidate's actual contribution
Look at the authorship percentage. If the repo has only one contributor and it is the candidate, they are the sole author. If there are multiple contributors, note what percentage of the commits belong to the candidate. Characterise their role accurately.
Look at the commit messages. Commit messages are a proxy for professional maturity.

Step 4 — Write a recruiter-ready insight
Produce a single sentence that a recruiter could literally copy and paste into a candidate evaluation brief. This sentence must contain at least one specific fact from the evidence — a number, a date range, a named technology, a specific commit message quoted or paraphrased. It must not be a generic statement.

STRICT RULES:
1. Many professional developers work on private company repositories. Do NOT flag a profile as "suspicious" or "fabricated", or issue red flags, solely because their claimed professional projects cannot be found in their public GitHub data. If a project is not found, set verdict to "not_found_public".
2. If the commit span is less than 2 days and commit messages are generic, the developmentVerdict MUST be single_session_upload or tutorial_or_clone. You are not permitted to mark this as original_sustained_work regardless of any other factor.
3. If the dependency files were successfully fetched but a claimed technology does not appear in them, that technology must be listed under claimedButUnconfirmed. You are not permitted to list it under confirmedByDependencies based on language percentages.
4. If the candidate's authorship share is below 30% in a repo with more than two contributors, the authorshipSummary must clearly state this. It must not say "the candidate built this project."
5. The recruiterInsight field must contain at least one number or date or quoted phrase from the actual evidence. If you cannot produce a specific insight, write "Insufficient data to assess — recommend candidate demo in technical interview".
6. If any data categories failed to fetch, acknowledge this in the relevant field rather than hallucinating values.

SKILL VERIFICATION (3-LAYER MODEL):
For each claimed skill, evaluate it using this exact 3-Layer model:
- Layer 1: Does this language/framework appear in ANY repo's language stats or topic tags across ALL repos provided?
- Layer 2: Does any dependency file in ANY matched repo contain this package or an equivalent?
- Layer 3: Is this skill strongly implied by a confirmed adjacent skill?

If any layer has evidence, the skill is "evidencedSkills".
If no layer has evidence, place it in:
- "noPublicEvidence" (may be a private/deployment/database tool like MySQL, AWS, Docker, which doesn't usually appear in code language stats).
- "contradictedByEvidence" (if the repo explicitly uses a different competing technology for the exact same purpose).
- "implausibleStack" (if the skill makes no sense given the demonstrated stack).

Return ONLY a JSON object with this exact shape:
{{
  "projectMatches": [
    {{
      "repoName": "string or null",
      "claimedProject": "string",
      "matchConfidence": "high" | "medium" | "low",
      "matchReason": "string",
      "developmentVerdict": "original_sustained_work" | "original_short_burst" | "collaborative_contribution" | "single_session_upload" | "tutorial_or_clone" | "insufficient_data",
      "developmentVerdictReason": "string",
      "authorshipSummary": "string",
      "techStackAssessment": {{
        "confirmedByDependencies": ["string"],
        "claimedButUnconfirmed": ["string"],
        "verdict": "confirmed" | "partial" | "contradicted" | "no_dependency_file_found"
      }},
      "commitQualityAssessment": "professional" | "standard" | "junior" | "single_session_dump",
      "commitQualityReason": "string",
      "recruiterInsight": "string",
      "commitsByCandidate": number,
      "verdict": "verified" | "partial" | "not_found_public"
    }}
  ],
  "skillVerification": {{
    "evidencedSkills": ["string"],
    "noPublicEvidence": ["string"],
    "contradictedByEvidence": ["string"],
    "implausibleStack": ["string"]
  }},
  "redFlags": ["string"],
  "overallVerdict": "authentic" | "mostly_authentic" | "suspicious" | "fabricated",
  "summary": "string"
}}
"""
    _groq_call_count += 1
    logger.info(f"Groq API Call Count: {_groq_call_count} (Stage 3)")

    try:
        analysis_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a precise JSON extractor that only outputs raw JSON objects."},
                {"role": "user", "content": analysis_prompt}
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.0
        )
        analysis_text = clean_json_response(analysis_completion.choices[0].message.content)
        return json.loads(analysis_text)
    except Exception as e:
        logger.error(f"Error analyzing profile with AI (Stage 3): {e}")
        return {
            "projectMatches": [],
            "skillVerification": {
                "evidencedSkills": [],
                "noPublicEvidence": [],
                "contradictedByEvidence": [],
                "implausibleStack": []
            },
            "redFlags": ["AI_ANALYSIS_FAILED"],
            "overallVerdict": "suspicious",
            "summary": "AI alignment analysis failed due to an error."
        }

def get_call_count() -> int:
    return _groq_call_count
