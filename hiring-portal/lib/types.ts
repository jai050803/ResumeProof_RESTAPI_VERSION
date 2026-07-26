export interface VerificationResult {
  id: string;
  transactionId: string;
  confidenceScore: number;
  status: "verified" | "flagged" | "rejected" | "error";
  githubUsername: string;
  reposFound: number;
  claimedProjects: number;
  verifiedProjects: number;
  commitAuthorship: boolean;
  skillAlignment: number;
  matchedSkills: string[];
  missingSkills: string[];
  flags: string[];
  aiAnalysis: AiAnalysis | null;
  rawGithubData: RawGithubData | null;
  createdAt: string;
}

export interface AiAnalysis {
  projectMatches: ProjectMatch[];
  skillVerification: {
    evidencedSkills?: string[];
    noPublicEvidence?: string[];
    contradictedByEvidence?: string[];
    implausibleStack?: string[];
    // legacy
    verifiedSkills?: string[];
    unverifiedSkills?: string[];
    missingFromGithub?: string[];
  };
  redFlags: string[];
  overallVerdict: "authentic" | "mostly_authentic" | "suspicious" | "fabricated";
  summary: string;
}

export interface ProjectMatch {
  claimedProject: string;
  repoName?: string | null;
  matchConfidence: string | number;
  matchReason?: string;
  developmentVerdict?: "original_sustained_work" | "original_short_burst" | "collaborative_contribution" | "single_session_upload" | "tutorial_or_clone" | "insufficient_data";
  developmentVerdictReason?: string;
  authorshipSummary?: string;
  techStackAssessment?: {
    confirmedByDependencies: string[];
    claimedButUnconfirmed: string[];
    verdict: "confirmed" | "partial" | "contradicted" | "no_dependency_file_found";
  };
  commitQualityAssessment?: "professional" | "standard" | "junior" | "single_session_dump";
  commitQualityReason?: string;
  recruiterInsight?: string;
  commitsByCandidate: number;
  verdict: "verified" | "partial" | "not_found" | "not_found_public";
  
  // Legacy fields
  matchedRepo?: string | null;
  techOverlap?: string[];
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  githubUsername: string;
  linkedinUrl?: string;
  trackingId: string;
  verificationStatus: "pending" | "verified" | "flagged" | "rejected" | "error";
  verificationResult: VerificationResult | null;
  verifiedAt: string | null;
  appliedAt: string;
}

export interface QualitySignals {
  accountAuthenticityScore: number;
  forkRatio: number;
  forkCount: number;
  originalCount: number;
  readmeCoverage: number;
  reposWithGoodReadme: number;
  lastCommitDaysAgo: number;
  activeMonthsInLastYear: number;
  contributionPattern: string;
  consistentWeeksLast6Months: number;
  primaryLanguage: string;
  languagesByDepth: { language: string; totalBytes: number; repoCount: number }[];
}

export interface RawGithubData {
  username?: string;
  qualitySignals?: QualitySignals;
  [key: string]: unknown;
}
