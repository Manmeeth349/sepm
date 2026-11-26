import {AlertCircle, CheckCircle2, Play} from 'lucide-react';
import {useState} from 'react';
import {
  RISK_PRIORITY_MATRIX,
  SPRINT_FORECAST,
  TICKET_DUPLICATE_REVIEW,
  USER_STORIES,
} from '../data/case55Data.ts';
import type {UnitTestResult} from '../lib/visitValidation.ts';

interface TestRunResponse {
  ok: boolean;
  executed_at: string;
  total: number;
  passed: number;
  failed: number;
  duration_ms: number;
  results: UnitTestResult[];
}

export function ScrumQaSection() {
  const [testRun, setTestRun] = useState<TestRunResponse | null>(null);
  const [runningTests, setRunningTests] = useState<boolean>(false);
  const [testError, setTestError] = useState<string | null>(null);

  const runLiveTests = async () => {
    setRunningTests(true);
    setTestError(null);
    try {
      const res = await fetch('/api/tests/run', {method: 'POST'});
      if (!res.ok) {
        throw new Error('Test runner endpoint returned an error.');
      }
      const data = (await res.json()) as TestRunResponse;
      setTestRun(data);
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : 'Unable to execute test suite.'
      );
    } finally {
      setRunningTests(false);
    }
  };

  // SVG Burndown coordinates
  const svgW = 460;
  const svgH = 200;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const burndownPoints = [
    {label: 'Start', ideal: 34, planned: 34},
    {label: 'Sprint 1', ideal: 23, planned: 24},
    {label: 'Sprint 2', ideal: 12, planned: 14},
    {label: 'Sprint 3', ideal: 1, planned: 4},
    {label: 'Sprint 4', ideal: 0, planned: 0},
  ];

  const xPos = (index: number) =>
    padL + (index / (burndownPoints.length - 1)) * plotW;
  const yPos = (val: number) => padT + (1 - val / 34) * plotH;

  const idealPath = burndownPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(p.ideal)}`)
    .join(' ');
  const plannedPath = burndownPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yPos(p.planned)}`)
    .join(' ');

  return (
    <section id="scrum-qa" className="py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div>
          <p className="text-xs font-mono text-slate-500 mb-1">
            03. Agile Planning &amp; Verification · Modules 2 &amp; 4
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Scrum Forecast, Automated Unit Tests &amp; Risk Matrix
          </h2>
        </div>

        {/* Scrum Stories & Sprint Velocity Forecast */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                L2.3 Epic Backlog · 5 User Stories (34 Points)
              </h3>
              <span className="text-xs font-mono text-slate-500">
                DoD: Review + Tests + AU-01
              </span>
            </div>
            <ul className="divide-y divide-slate-200">
              {USER_STORIES.map((story) => (
                <li key={story.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-blue-700">
                        {story.id}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {story.title}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                      {story.points} pts
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Acceptance: {story.criteria}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  L2.4 Three-Sprint Velocity Forecast &amp; Burndown
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Past velocity: 10, 12, 11 (mean 11 pts) → conservative 4-sprint
                  plan (10, 10, 10, 4).
                </p>
              </div>
              <span className="text-xs font-mono text-slate-600 tabular-nums">
                34 / 11 ≈ 3.1 sprints
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-md p-3 mb-4">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto"
                role="img"
                aria-label="Sprint burndown chart showing 34 story points across 4 sprints"
              >
                {[0, 10, 20, 34].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={yPos(tick)}
                      x2={svgW - padR}
                      y2={yPos(tick)}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={yPos(tick) + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {tick}
                    </text>
                  </g>
                ))}

                <path
                  d={idealPath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d={plannedPath}
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="2.5"
                />

                {burndownPoints.map((pt, i) => (
                  <g key={pt.label}>
                    <circle
                      cx={xPos(i)}
                      cy={yPos(pt.planned)}
                      r="4"
                      fill="#1D4ED8"
                    />
                    <text
                      x={xPos(i)}
                      y={svgH - 8}
                      textAnchor="middle"
                      className="fill-slate-600 text-[10px] font-mono"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="mt-2 flex items-center justify-end gap-4 text-[11px] font-mono text-slate-600">
                <span>— Conservative Plan (10/10/10/4)</span>
                <span>-- Velocity Mean (11/sprint)</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 pr-3">Sprint</th>
                    <th className="py-1.5 px-3 text-right">Planned</th>
                    <th className="py-1.5 px-3 text-right">Remaining</th>
                    <th className="py-1.5 pl-3">Scope Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SPRINT_FORECAST.sprints.map((sp) => (
                    <tr key={sp.sprint}>
                      <td className="py-2 pr-3 font-semibold text-slate-900">
                        {sp.sprint}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                        {sp.planned} pts
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                        {sp.remainingEnd} pts
                      </td>
                      <td className="py-2 pl-3 text-slate-600">{sp.focus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Live Automated Validation Test Runner (L4.2 / Appendix D) */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                L4.2 Automated Validation Test Suite (Appendix D)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Executes all 8 real validation boundary checks on the Express
                backend via <span className="font-mono">POST /api/tests/run</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void runLiveTests()}
              disabled={runningTests}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {runningTests ? 'Running Suite...' : 'Run 8 Validation Tests'}
              </span>
            </button>
          </div>

          {testError && (
            <div className="p-4 bg-rose-50 border-b border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{testError}</span>
            </div>
          )}

          {!testRun ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">
                No live test execution has been run in this session yet. Click{' '}
                <strong>Run 8 Validation Tests</strong> to execute real checks
                and record observed pass/fail counts (L5.1).
              </p>
            </div>
          ) : (
            <div>
              <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-mono tabular-nums">
                <div className="flex items-center gap-3">
                  <span
                    className={`font-semibold flex items-center gap-1 ${
                      testRun.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {testRun.passed}/{testRun.total} Passed (
                    {Math.round((testRun.passed / testRun.total) * 100)}%)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-600">
                    Duration: {testRun.duration_ms} ms
                  </span>
                </div>
                <span className="text-slate-500">
                  Executed: {testRun.executed_at}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/40 text-slate-600">
                      <th className="py-2.5 px-4">ID</th>
                      <th className="py-2.5 px-4">Test Function</th>
                      <th className="py-2.5 px-4">Requirement</th>
                      <th className="py-2.5 px-4">Assertion</th>
                      <th className="py-2.5 px-4 text-right">Time</th>
                      <th className="py-2.5 px-4 text-right">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {testRun.results.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                          {r.id}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-800">
                          {r.name}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-blue-700">
                          {r.requirementRef}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {r.assertion}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500">
                          {r.durationMs} ms
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-semibold">
                          {r.passed ? (
                            <span className="text-emerald-700">PASS</span>
                          ) : (
                            <span className="text-rose-700">FAIL</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* L4.4 Risk Priority Matrix & L2.5 Duplicate Review */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                L4.4 Risk-Prioritized Testing Matrix
              </h3>
              <span className="text-xs font-mono text-slate-500">
                Likelihood × Impact
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600">
                    <th className="py-2.5 px-4">Test Area</th>
                    <th className="py-2.5 px-3 text-right">L</th>
                    <th className="py-2.5 px-3 text-right">I</th>
                    <th className="py-2.5 px-3 text-right">Score</th>
                    <th className="py-2.5 px-4 text-right">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {RISK_PRIORITY_MATRIX.map((item) => (
                    <tr key={item.area} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-medium text-slate-900">
                        {item.area}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                        {item.likelihood}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                        {item.impact}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                        {item.score}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold">
                        <span
                          className={
                            item.priority === 'Critical'
                              ? 'text-rose-700'
                              : item.priority === 'High'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                          }
                        >
                          {item.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-semibold text-slate-900">
                L2.5 AI Ticket Duplicate Detection Review
              </h3>
            </div>
            <ul className="divide-y divide-slate-200">
              {TICKET_DUPLICATE_REVIEW.map((row) => (
                <li key={row.pair} className="p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-blue-700">
                      {row.pair}
                    </span>
                    <span className="text-slate-500">Human Verified</span>
                  </div>
                  <div className="font-medium text-slate-900 mt-1">
                    {row.summary}
                  </div>
                  <p className="text-slate-600 mt-0.5">{row.verdict}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
