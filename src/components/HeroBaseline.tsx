import {ShieldAlert} from 'lucide-react';
import {CASE_BASELINE, CORE_CASE_IDS} from '../data/case55Data.ts';

interface HeroBaselineProps {
  onJumpToWorkbench: () => void;
  onJumpToRepo: () => void;
}

export function HeroBaseline({
  onJumpToWorkbench,
  onJumpToRepo,
}: HeroBaselineProps) {
  return (
    <section
      id="top"
      className="bg-white border-b border-slate-200 py-10 lg:py-12"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-500 mb-3">
              <span>Case {CASE_BASELINE.caseNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{CASE_BASELINE.studentName}</span>
              <span aria-hidden="true">·</span>
              <span>{CASE_BASELINE.usn}</span>
              <span aria-hidden="true">·</span>
              <span>{CASE_BASELINE.section}</span>
              <span aria-hidden="true">·</span>
              <span>Synthetic Data Only</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.625rem] font-bold tracking-tight text-slate-900 leading-[1.12] text-balance max-w-3xl">
              {CASE_BASELINE.title}
            </h1>

            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
              {CASE_BASELINE.subtitle}. Built as an interactive visit-form
              validation prototype with an immutable{' '}
              <span className="font-mono text-slate-800">AU-01</span> audit
              trail under the V-Model lifecycle and Scrum delivery governance.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onJumpToWorkbench}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                Open Visit Workbench
              </button>
              <button
                type="button"
                onClick={onJumpToRepo}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                GitHub &amp; CI Artifacts
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 mb-3">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Project Baseline &amp; Safety Scope</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-b border-slate-200 pb-3.5 mb-3.5">
              <div>
                <dt className="text-slate-500">Process Model</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {CASE_BASELINE.processModel}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Agile Method</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {CASE_BASELINE.agileMethod}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">AI Assistant</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {CASE_BASELINE.aiTool}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Data Policy</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  Synthetic Only
                </dd>
              </div>
            </dl>
            <p className="text-xs text-slate-600 leading-relaxed">
              {CASE_BASELINE.safetyNote}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CORE_CASE_IDS.map((item) => (
            <div
              key={item.id}
              className="bg-slate-50 border border-slate-200 rounded-lg p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                  {item.id}
                </span>
                <span className="text-xs text-slate-500">{item.category}</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
