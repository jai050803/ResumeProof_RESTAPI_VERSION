"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Candidate } from "@/lib/types";

// SVG Icons
const IconPending = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400 animate-spin">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const IconVerified = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const IconFlagged = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const IconRejected = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-600">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const IconError = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

export default function StatusPage() {
  const { trackingId } = useParams<{ trackingId: string }>();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchStatus() {
    try {
      const res = await fetch(`/api/status?trackingId=${trackingId}`);
      if (!res.ok) { setError("Tracking ID not found."); return; }
      const data = await res.json();
      setCandidate(data);
    } catch {
      setError("Failed to load status.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStatus();
    const iv = setInterval(fetchStatus, 10000); // poll every 10s
    return () => clearInterval(iv);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackingId]);

  if (loading) return (
    <div className="animate-fade-in">
      <main className="min-h-screen bg-[#F8F9FC] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </main>
    </div>
  );

  if (error) return (
    <div className="animate-fade-in">
      <main className="min-h-screen bg-[#F8F9FC] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-500 mb-4 font-medium">{error}</p>
          <Link href="/" className="text-indigo-600 hover:text-indigo-800 transition-colors duration-150 text-sm font-medium flex items-center gap-1 justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );

  if (!candidate) return null;

  const status = candidate.verificationStatus;
  const result = candidate.verificationResult;

  const statusConfig = {
    pending: { icon: <IconPending />, color: "text-indigo-600", label: "Verification in Progress" },
    verified: { icon: <IconVerified />, color: "text-emerald-600", label: "Profile Verified" },
    flagged: { icon: <IconFlagged />, color: "text-amber-600", label: "Flagged for Review" },
    rejected: { icon: <IconRejected />, color: "text-red-600", label: "Unable to Verify" },
    error: { icon: <IconError />, color: "text-red-500", label: "Verification Error" },
  }[status] ?? { icon: <IconPending />, color: "text-indigo-600", label: "Verification in Progress" };

  return (
    <div className="animate-fade-in">
      <main className="min-h-screen bg-[#F8F9FC] py-10 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="text-slate-500 hover:text-slate-700 text-sm transition-colors duration-150 flex items-center gap-1 mb-6 font-medium">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><polyline points="15 18 9 12 15 6" /></svg>
            Back to Home
          </Link>

          {/* Status Header Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6 text-left relative overflow-hidden hover:shadow-md transition-shadow duration-150">
            <div className="flex items-center gap-6 relative z-10">
              <div className="shrink-0">{statusConfig.icon}</div>
              <div className="flex-1">
                <h1 className={`text-2xl font-bold mb-3 ${statusConfig.color}`}>{statusConfig.label}</h1>
                <div className="flex flex-wrap items-center gap-3">
                <div className="font-mono text-xs bg-slate-100 border border-slate-200 rounded px-2 py-1 text-slate-600">
                  {trackingId}
                </div>
                <div className="text-slate-400 text-xs">
                  Applied {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>
          {status === "pending" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100 overflow-hidden">
              <div className="h-full bg-indigo-400 animate-[slide_2s_ease-in-out_infinite]" style={{ width: '50%', transform: 'translateX(-100%)' }} />
              <style>{`
                @keyframes slide {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(200%); }
                }
              `}</style>
            </div>
          )}
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Confidence Score */}
              <div className="col-span-1 md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-1">Confidence Score</div>
                    <div className={`text-4xl font-black ${result.confidenceScore >= 75 ? "text-emerald-600" : result.confidenceScore >= 50 ? "text-amber-600" : "text-red-600"}`}>
                      {result.confidenceScore}
                    </div>
                  </div>
                  <div className={`text-sm font-semibold px-3 py-1 rounded-full ${result.confidenceScore >= 75 ? "bg-emerald-50 text-emerald-700" : result.confidenceScore >= 50 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                    {result.confidenceScore >= 75 ? "Strong Match" : result.confidenceScore >= 50 ? "Moderate Match" : "Weak Match"}
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${result.confidenceScore >= 75 ? "bg-emerald-600" : result.confidenceScore >= 50 ? "bg-amber-600" : "bg-red-600"}`}
                    style={{ width: `${result.confidenceScore}%` }}
                  />
                </div>
              </div>

              {/* Repos Found */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150 relative">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 absolute top-6 right-6">
                  <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-1.22-1.82A2 2 0 0 0 9.53 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                  <polyline points="10 12 8 14 10 16" />
                  <polyline points="14 12 16 14 14 16" />
                </svg>
                <div className="text-3xl font-bold text-slate-900 mb-1">{result.reposFound}</div>
                <div className="text-sm font-medium text-slate-500">Repos Found</div>
              </div>

              {/* Projects Verified */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150 relative">
                <div className="absolute top-6 right-6 w-8 h-8">
                  <svg viewBox="0 0 36 36" className="w-full h-full">
                    <path className="text-slate-100" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-emerald-500" strokeWidth="4" strokeDasharray={`${(result.verifiedProjects / Math.max(result.claimedProjects, 1)) * 100}, 100`} stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                </div>
                <div className="text-3xl font-bold text-slate-900 mb-1">{result.verifiedProjects} <span className="text-lg text-slate-400">/ {result.claimedProjects}</span></div>
                <div className="text-sm font-medium text-slate-500">Projects Verified</div>
              </div>

              {/* Skill Alignment */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <div className={`text-3xl font-bold mb-1 ${result.skillAlignment >= 75 ? "text-emerald-600" : result.skillAlignment >= 50 ? "text-amber-600" : "text-red-600"}`}>{result.skillAlignment}%</div>
                <div className="text-sm font-medium text-slate-500 mb-3">Skill Alignment</div>
                <div className="flex gap-1 h-1.5 w-full">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className={`flex-1 rounded-sm ${i < Math.round(result.skillAlignment / 20) ? (result.skillAlignment >= 75 ? "bg-emerald-500" : result.skillAlignment >= 50 ? "bg-amber-500" : "bg-red-500") : "bg-slate-100"}`} />
                  ))}
                </div>
              </div>

              {/* Commit Authorship */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150 flex flex-col justify-center">
                <div className="text-sm font-medium text-slate-500 mb-2">Commit Authorship</div>
                <div className="flex items-center gap-2">
                  {result.reposFound > 0 ? (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      <span className="text-base font-bold text-emerald-700">Confirmed</span>
                    </>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span className="text-base font-bold text-slate-600">Not Confirmed</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Project Matches */}
            {result.aiAnalysis?.projectMatches && result.aiAnalysis.projectMatches.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <h3 className="text-base font-semibold text-slate-900 mb-4">Project Verification Details</h3>
                <div className="space-y-6">
                  {result.aiAnalysis.projectMatches.map((pm, i) => (
                    <div key={i} className="flex flex-col p-5 rounded-xl bg-white border border-slate-200 shadow-sm gap-4 relative overflow-hidden">
                      {/* Header row */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                          <div className="font-bold text-slate-900 text-lg mb-1">{pm.claimedProject}</div>
                          {(pm.repoName || pm.matchedRepo) && (
                            <div className="text-sm font-medium text-indigo-600 flex items-center gap-1.5 hover:underline">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
                              <a href={`https://github.com/${result.githubUsername}/${(pm.repoName || pm.matchedRepo || "").split('/').pop()}`} target="_blank" rel="noopener noreferrer">
                                {pm.repoName || pm.matchedRepo}
                              </a>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            pm.verdict === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                            pm.verdict === 'partial' ? 'bg-amber-100 text-amber-800' :
                            'bg-slate-200 text-slate-800'
                          }`}>
                            {pm.verdict === 'verified' ? 'Verified' : pm.verdict === 'partial' ? 'Partial Match' : pm.verdict === 'not_found_public' ? 'Not Public' : 'Not Found'}
                          </span>
                          {pm.matchConfidence && (
                            <div className={`text-xs font-semibold px-2 py-0.5 rounded ${
                              pm.matchConfidence === 'high' || (typeof pm.matchConfidence === 'number' && pm.matchConfidence >= 75) ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              pm.matchConfidence === 'medium' || (typeof pm.matchConfidence === 'number' && pm.matchConfidence >= 50) ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                              'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              {typeof pm.matchConfidence === 'string' ? pm.matchConfidence.charAt(0).toUpperCase() + pm.matchConfidence.slice(1) + ' Confidence Match' : pm.matchConfidence + '% Match'}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Recruiter Insight */}
                      {pm.recruiterInsight && (
                        <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg mt-1">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-indigo-800 mb-1">Recruiter Insight</h4>
                          <p className="text-indigo-900 text-sm font-medium leading-relaxed">
                            "{pm.recruiterInsight}"
                          </p>
                        </div>
                      )}

                      {/* Deep Details Grid */}
                      {(pm.developmentVerdict || pm.commitQualityAssessment || pm.authorshipSummary || pm.techStackAssessment) ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
                          {/* Development Verdict */}
                          {pm.developmentVerdict && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Development Pattern</h4>
                              <div className={`text-sm font-bold mb-1 ${
                                pm.developmentVerdict === 'original_sustained_work' || pm.developmentVerdict === 'collaborative_contribution' ? 'text-emerald-700' :
                                pm.developmentVerdict === 'original_short_burst' ? 'text-indigo-700' :
                                pm.developmentVerdict === 'single_session_upload' || pm.developmentVerdict === 'tutorial_or_clone' ? 'text-red-600' :
                                'text-slate-700'
                              }`}>
                                {pm.developmentVerdict.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </div>
                              {pm.developmentVerdictReason && <p className="text-xs text-slate-600">{pm.developmentVerdictReason}</p>}
                            </div>
                          )}

                          {/* Commit Quality */}
                          {pm.commitQualityAssessment && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Commit Quality</h4>
                              <div className={`text-sm font-bold mb-1 ${
                                pm.commitQualityAssessment === 'professional' ? 'text-emerald-700' :
                                pm.commitQualityAssessment === 'standard' ? 'text-indigo-700' :
                                pm.commitQualityAssessment === 'junior' ? 'text-amber-700' :
                                'text-red-600'
                              }`}>
                                {pm.commitQualityAssessment.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </div>
                              {pm.commitQualityReason && <p className="text-xs text-slate-600">{pm.commitQualityReason}</p>}
                            </div>
                          )}

                          {/* Authorship */}
                          {pm.authorshipSummary && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 md:col-span-2">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Authorship Summary</h4>
                              <p className="text-sm text-slate-700 font-medium">{pm.authorshipSummary}</p>
                            </div>
                          )}

                          {/* Tech Stack */}
                          {pm.techStackAssessment && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 md:col-span-2">
                              <div className="flex justify-between items-center mb-3">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tech Stack Verification</h4>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                  pm.techStackAssessment.verdict === 'confirmed' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                                  pm.techStackAssessment.verdict === 'partial' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                  pm.techStackAssessment.verdict === 'contradicted' ? 'bg-red-100 text-red-700 border border-red-200' :
                                  'bg-slate-200 text-slate-600'
                                }`}>
                                  {pm.techStackAssessment.verdict}
                                </span>
                              </div>
                              <div className="space-y-3">
                                {pm.techStackAssessment.confirmedByDependencies && pm.techStackAssessment.confirmedByDependencies.length > 0 && (
                                  <div>
                                    <p className="text-[10px] font-semibold text-emerald-600 uppercase mb-1.5 flex items-center gap-1">
                                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                      Confirmed in code/dependencies
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {pm.techStackAssessment.confirmedByDependencies.map(t => (
                                        <span key={t} className="bg-white border border-emerald-200 text-emerald-700 text-xs font-medium px-2 py-0.5 rounded">{t}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {pm.techStackAssessment.claimedButUnconfirmed && pm.techStackAssessment.claimedButUnconfirmed.length > 0 && (
                                  <div>
                                    <p className="text-[10px] font-semibold text-amber-600 uppercase mb-1.5 flex items-center gap-1 mt-2">
                                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                                      Claimed but not found in repo
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {pm.techStackAssessment.claimedButUnconfirmed.map(t => (
                                        <span key={t} className="bg-white border border-amber-200 text-amber-700 text-xs font-medium px-2 py-0.5 rounded">{t}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Legacy view */
                        <div className="mt-2 flex flex-wrap gap-2">
                          {pm.techOverlap?.map(t => (
                            <span key={t} className="bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skill Verification */}
            {result.aiAnalysis?.skillVerification ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <h3 className="text-base font-semibold text-slate-900 mb-4">Skill Verification Details</h3>
                
                {/* 3-Layer Model Display */}
                {(result.aiAnalysis.skillVerification.evidencedSkills || result.aiAnalysis.skillVerification.noPublicEvidence || result.aiAnalysis.skillVerification.contradictedByEvidence || result.aiAnalysis.skillVerification.implausibleStack) ? (
                  <div className="space-y-4">
                    {result.aiAnalysis.skillVerification.evidencedSkills && result.aiAnalysis.skillVerification.evidencedSkills.length > 0 && (
                      <div className="bg-emerald-50/50 p-4 rounded-lg border border-emerald-100">
                        <h4 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                          Evidenced on GitHub
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.evidencedSkills.map((s) => (
                            <span key={s} className="bg-white border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full shadow-sm">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {result.aiAnalysis.skillVerification.noPublicEvidence && result.aiAnalysis.skillVerification.noPublicEvidence.length > 0 && (
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                          No Public Evidence (May be private/deployment)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.noPublicEvidence.map((s) => (
                            <span key={s} className="bg-white border border-slate-200 text-slate-600 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.aiAnalysis.skillVerification.contradictedByEvidence && result.aiAnalysis.skillVerification.contradictedByEvidence.length > 0 && (
                      <div className="bg-red-50/50 p-4 rounded-lg border border-red-100">
                        <h4 className="text-xs font-semibold text-red-800 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                          Contradicted by Evidence
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.contradictedByEvidence.map((s) => (
                            <span key={s} className="bg-white border border-red-200 text-red-700 text-xs font-medium px-3 py-1 rounded-full shadow-sm">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.aiAnalysis.skillVerification.implausibleStack && result.aiAnalysis.skillVerification.implausibleStack.length > 0 && (
                      <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-100">
                        <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                          Implausible given stack
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.implausibleStack.map((s) => (
                            <span key={s} className="bg-white border border-amber-200 text-amber-700 text-xs font-medium px-3 py-1 rounded-full shadow-sm">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Legacy Display */
                  <div className="space-y-4">
                    {result.aiAnalysis.skillVerification.verifiedSkills && result.aiAnalysis.skillVerification.verifiedSkills.length > 0 && (
                      <div className="mb-5">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><polyline points="20 6 9 17 4 12"/></svg>
                          Verified on GitHub
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.verifiedSkills.map((s) => (
                            <span key={s} className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {result.aiAnalysis.skillVerification.unverifiedSkills && result.aiAnalysis.skillVerification.unverifiedSkills.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                          Claimed but Unverified
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.aiAnalysis.skillVerification.unverifiedSkills.map((s) => (
                            <span key={s} className="bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Fallback to original skills display if aiAnalysis is missing */}
                {result.matchedSkills && result.matchedSkills.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                    <h3 className="text-base font-semibold text-slate-900 mb-3">Verified Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.matchedSkills.map((s) => (
                        <span key={s} className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.missingSkills && result.missingSkills.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                    <h3 className="text-base font-semibold text-slate-900 mb-3">Skills Not Found in GitHub</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.missingSkills.map((s) => (
                        <span key={s} className="bg-slate-100 border border-slate-200 text-slate-500 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* GitHub Quality Signals */}
            {(result.rawGithubData as any)?.qualitySignals ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <h3 className="text-base font-semibold text-slate-900 mb-4">GitHub Authenticity Signals</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="text-xs text-slate-500 font-medium mb-1">Authenticity Score</div>
                    <div className="text-2xl font-bold text-slate-900">{(result.rawGithubData as any).qualitySignals.accountAuthenticityScore}<span className="text-sm text-slate-400 font-medium">/100</span></div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="text-xs text-slate-500 font-medium mb-1">Active Months</div>
                    <div className="text-2xl font-bold text-slate-900">{(result.rawGithubData as any).qualitySignals.activeMonthsInLastYear}<span className="text-sm text-slate-400 font-medium">/12</span></div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="text-xs text-slate-500 font-medium mb-1">Primary Language</div>
                    <div className="text-lg font-bold text-slate-900 mt-1">{(result.rawGithubData as any).qualitySignals.primaryLanguage}</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="text-xs text-slate-500 font-medium mb-1">Contribution Pattern</div>
                    <div className="text-sm font-bold text-slate-900 mt-1 capitalize">{(result.rawGithubData as any).qualitySignals.contributionPattern.replace('_', ' ')}</div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Flags */}
            {((result.flags && result.flags.length > 0) || (result.aiAnalysis?.redFlags && result.aiAnalysis.redFlags.length > 0)) && (
              <div className="bg-amber-50/30 border border-amber-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <h3 className="flex items-center gap-2 font-semibold text-base text-amber-700 mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  Review Flags
                </h3>
                <ul className="space-y-2">
                  {[...Array.from(new Set([...(result.flags || []), ...(result.aiAnalysis?.redFlags || [])]))].map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-amber-800 text-sm">
                      <span className="text-amber-500 mt-1">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Assessment */}
            {result.aiAnalysis?.summary && (
              <div className="bg-indigo-50/20 border border-indigo-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-150">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600">
                      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                    </svg>
                    <h3 className="text-indigo-900 text-sm uppercase tracking-widest font-bold">AI Assessment</h3>
                  </div>
                  {result.aiAnalysis.overallVerdict && (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      result.aiAnalysis.overallVerdict === 'authentic' ? 'bg-emerald-100 text-emerald-800' :
                      result.aiAnalysis.overallVerdict === 'mostly_authentic' ? 'bg-indigo-100 text-indigo-800' :
                      result.aiAnalysis.overallVerdict === 'suspicious' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {result.aiAnalysis.overallVerdict.replace('_', ' ')}
                    </span>
                  )}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{result.aiAnalysis.summary}</p>
              </div>
            )}

            {/* Raw Evidence & Data Section */}
            {(result.rawGithubData as any)?.repos && Array.isArray((result.rawGithubData as any).repos) && (result.rawGithubData as any).repos.length > 0 ? (
              <div className="bg-slate-900 rounded-xl p-6 shadow-sm overflow-hidden text-slate-300">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-4">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                    <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"/><polyline points="14 2 14 8 20 8"/><path d="m3 15 2 2 4-4"/>
                  </svg>
                  <h3 className="text-slate-100 text-sm uppercase tracking-widest font-bold">Raw GitHub Evidence</h3>
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  The following data was fetched directly from GitHub via API and served as the ground-truth evidence for this report.
                </p>
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                  {((result.rawGithubData as any).repos as any[]).map((repo, i) => (
                    <div key={i} className="bg-slate-800 rounded p-4 border border-slate-700">
                      <div className="flex justify-between items-start mb-2">
                        <a href={`https://github.com/${repo.full_name}`} target="_blank" rel="noopener noreferrer" className="text-indigo-400 font-medium hover:underline flex items-center gap-1.5">
                          {repo.name}
                          {repo.is_fork && <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded ml-2 uppercase tracking-wide">Fork</span>}
                        </a>
                        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                          <span className="flex items-center gap-1"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>{repo.stars}</span>
                          <span className="flex items-center gap-1"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"/><path d="M12 12v3"/></svg>{repo.forks}</span>
                        </div>
                      </div>
                      
                      {repo.description && <p className="text-xs text-slate-400 mb-3">{repo.description}</p>}
                      
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-slate-500 mr-2 uppercase text-[10px] font-bold">Commits</span>
                          <span className="font-mono text-slate-300">{repo.commit_count || 0} recent</span>
                        </div>
                        <div>
                          <span className="text-slate-500 mr-2 uppercase text-[10px] font-bold">Created</span>
                          <span className="font-mono text-slate-300">{new Date(repo.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {repo.topics && repo.topics.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {repo.topics.map((t: string) => (
                            <span key={t} className="text-[10px] bg-slate-700/50 text-slate-300 border border-slate-600 px-1.5 py-0.5 rounded">{t}</span>
                          ))}
                        </div>
                      )}
                      
                      {repo.languages && Object.keys(repo.languages).length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-700/50">
                          <span className="text-slate-500 mr-2 uppercase text-[10px] font-bold">Languages Detected</span>
                          <div className="flex flex-wrap gap-3 mt-1.5">
                            {Object.entries(repo.languages).slice(0, 5).map(([lang, bytes]) => (
                              <div key={lang} className="flex items-center gap-1.5 text-xs text-slate-300">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                {lang} <span className="text-slate-500 font-mono text-[10px]">({Math.round((bytes as number)/1024)}kb)</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Auto Refresh */}
        {status === "pending" && (
          <div className="mt-8 flex items-center justify-center gap-2 text-slate-400 text-xs">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 21v-5h5" />
            </svg>
            Auto-refreshing every 10 seconds
          </div>
        )}
      </div>
      </main>
    </div>
  );
}
