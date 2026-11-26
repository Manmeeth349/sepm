import {Check, Copy, GitBranch, ShieldCheck} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  AI_USAGE_LOG,
  CASE_BASELINE,
  EVIDENCE_CHECKLIST,
  PROMPT_COMPARISON,
  REPO_ARTIFACTS,
  SAFE_USE_CHECKLIST,
} from '../data/case55Data.ts';

const CHECKLIST_STORAGE_KEY = 'case55_evidence_checked_v1';

export function DevOpsEthicsSection() {
  const [activeArtifactId, setActiveArtifactId] = useState<string>(
    REPO_ARTIFACTS[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>(
    () => {
      try {
        const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Record<number, boolean>) : {};
      } catch {
        return {};
      }
    }
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify(checkedItems)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedItems]);

  const activeArtifact =
    REPO_ARTIFACTS.find((a) => a.id === activeArtifactId) ?? REPO_ARTIFACTS[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const toggleEvidence = (index: number) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const completedCount = EVIDENCE_CHECKLIST.filter(
    (_, idx) => checkedItems[idx]
  ).length;

  const gitCommands = `git remote add origin https://github.com/<your-username>/case55-clinical-trial-data-capture.git
git branch -M main
git push -u origin main`;

  return (
    <section id="devops" className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div>
          <p className="text-xs font-mono text-slate-500 mb-1">
            04. DevOps, CI/CD &amp; Ethical AI Governance · Modules 3 &amp; 5
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Standard Repository Artifacts, Prompt Governance &amp; Submission
            Checklist
          </h2>
        </div>

        {/* Standard Repository & GitHub Push Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Repository Source &amp; CI/CD Files (Appendices C–H &amp;
                  GitHub Actions)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All files below are packaged directly in this repository.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(activeArtifact.id, activeArtifact.code)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer whitespace-nowrap"
              >
                {copiedId === activeArtifact.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy File</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/50 flex flex-wrap gap-1.5">
              {REPO_ARTIFACTS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setActiveArtifactId(art.id)}
                  className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer whitespace-nowrap ${
                    activeArtifact.id === art.id
                      ? 'bg-blue-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {art.filename}
                </button>
              ))}
            </div>

            <div className="px-5 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 bg-white">
              <span>{activeArtifact.description}</span>
              <span className="font-mono text-slate-500 shrink-0 ml-3">
                {activeArtifact.appendix}
              </span>
            </div>

            <pre className="p-5 bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-[380px] leading-relaxed">
              {activeArtifact.code}
            </pre>
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <GitBranch className="w-4 h-4 text-blue-700 shrink-0" />
              <span>GitHub Flow &amp; Push Commands (L3.3)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This repository follows standard GitHub Flow: protected{' '}
              <span className="font-mono text-slate-800">main</span> branch,
              CI quality gates via{' '}
              <span className="font-mono text-slate-800">
                .github/workflows/ci.yml
              </span>
              , <span className="font-mono text-slate-800">README.md</span>,{' '}
              <span className="font-mono text-slate-800">CONTRIBUTING.md</span>,
              and <span className="font-mono text-slate-800">LICENSE</span>.
            </p>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Push to Your GitHub Repository
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('git-push', gitCommands)}
                  className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  {copiedId === 'git-push' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3 bg-slate-900 text-slate-100 rounded text-[11px] font-mono overflow-x-auto leading-relaxed">
                {gitCommands}
              </pre>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200">
              <li>1. Create an empty repository on GitHub (no README init).</li>
              <li>
                2. Run the commands above inside the project directory.
              </li>
              <li>
                3. Enable Branch Protection on{' '}
                <span className="font-mono">main</span> requiring PR review and
                the <span className="font-mono">CI Quality Gate</span> status
                check.
              </li>
            </ul>
          </div>
        </div>

        {/* Prompt Engineering Comparison (L3.1) & AI Usage Log (Appendix J) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-semibold text-slate-900">
                L3.1 Prompt Engineering Comparison
              </h3>
            </div>
            <ul className="divide-y divide-slate-200">
              {PROMPT_COMPARISON.map((p) => (
                <li key={p.tier} className="p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {p.tier}
                    </span>
                    <span className="font-mono text-slate-500">
                      {p.completeness} · {p.clarity} · {p.testability}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded p-2.5 text-slate-800">
                    {p.prompt}
                  </p>
                  <p className="mt-1.5 text-slate-600">{p.notes}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-900">
                  Appendix J · AI Usage &amp; Verification Log
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600">
                      <th className="py-2 px-4">Step</th>
                      <th className="py-2 px-4">Prompt / Purpose</th>
                      <th className="py-2 px-4">Verification</th>
                      <th className="py-2 px-4">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {AI_USAGE_LOG.map((row) => (
                      <tr key={row.step}>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                          #{row.step}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {row.purpose}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {row.verification}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-blue-700">
                          {row.decision}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>L5.3–L5.5 Ethical AI &amp; Safe-Use Controls</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {SAFE_USE_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-mono text-emerald-700 select-none">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Appendix I 26-Item Evidence Checklist & Appendix K AI Disclosure */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Appendix I · Evidence &amp; Submission Checklist
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Interactive readiness tracker persisted locally in your browser.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
              {completedCount} / {EVIDENCE_CHECKLIST.length} Verified
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {EVIDENCE_CHECKLIST.map((item, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <label
                  key={item}
                  className={`flex items-start gap-2.5 p-2.5 rounded border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-50/60 border-emerald-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEvidence(idx)}
                    className="mt-0.5 accent-blue-700 cursor-pointer shrink-0"
                  />
                  <span className={checked ? 'line-through text-slate-500' : ''}>
                    {item}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900">
              Appendix K — AI Disclosure Statement:
            </strong>{' '}
            ChatGPT was used to assist with drafting, planning, and example code
            for Case {CASE_BASELINE.caseNumber} ({CASE_BASELINE.studentName},{' '}
            {CASE_BASELINE.usn}). All generated outputs, validation tests,
            audit-trail behavior, and repository files require human verification
            before submission; zero real patient data was submitted to any AI
            tool.
          </div>
        </div>
      </div>
    </section>
  );
}
