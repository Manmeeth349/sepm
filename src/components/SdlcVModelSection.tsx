import {RotateCcw} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  DECISION_CRITERIA,
  type DecisionCriterion,
  MODULE_CURRICULUM,
  PROCESS_MODEL_SCORES,
  REQUIREMENTS_LIST,
  VMODEL_STAGES,
} from '../data/case55Data.ts';

export function SdlcVModelSection() {
  const [selectedStageId, setSelectedStageId] = useState<string>('req');
  const [activeModule, setActiveModule] = useState<number>(1);
  const [reqTab, setReqTab] = useState<'functional' | 'nonFunctional'>(
    'functional'
  );

  const [weights, setWeights] = useState<Record<DecisionCriterion['key'], number>>(
    {
      traceability: 30,
      riskControl: 25,
      adaptability: 20,
      documentation: 15,
      deliverySpeed: 10,
    }
  );

  const totalWeight = useMemo(
    () => Object.values(weights).reduce((acc, v) => acc + v, 0),
    [weights]
  );

  const rankedModels = useMemo(() => {
    const divisor = totalWeight > 0 ? totalWeight : 100;
    return PROCESS_MODEL_SCORES.map((m) => {
      const weighted = DECISION_CRITERIA.reduce((sum, c) => {
        return sum + (weights[c.key] / divisor) * m.scores[c.key];
      }, 0);
      return {
        ...m,
        weightedScore: Number(weighted.toFixed(2)),
      };
    }).sort((a, b) => b.weightedScore - a.weightedScore);
  }, [weights, totalWeight]);

  const resetWeights = () => {
    setWeights({
      traceability: 30,
      riskControl: 25,
      adaptability: 20,
      documentation: 15,
      deliverySpeed: 10,
    });
  };

  const selectedStage =
    VMODEL_STAGES.find((s) => s.id === selectedStageId) ?? VMODEL_STAGES[0];
  const pairedStage = VMODEL_STAGES.find(
    (s) => s.id === selectedStage.pairedWith
  );

  const currentModule =
    MODULE_CURRICULUM.find((m) => m.moduleNumber === activeModule) ??
    MODULE_CURRICULUM[0];

  const leftStages = VMODEL_STAGES.filter((s) => s.side === 'verification');
  const buildStage = VMODEL_STAGES.find((s) => s.side === 'build');
  const rightStages = [...VMODEL_STAGES]
    .filter((s) => s.side === 'validation')
    .sort((a, b) => a.level - b.level);

  const isHighlighted = (id: string) =>
    id === selectedStage.id || id === selectedStage.pairedWith;

  return (
    <section id="sdlc" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div>
          <p className="text-xs font-mono text-slate-500 mb-1">
            02. Lifecycle Architecture · Module 1 &amp; L1.1–L1.4
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            V-Model Verification &amp; Process Decision Matrix
          </h2>
        </div>

        {/* Interactive V-Model Mapping */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Interactive V-Model Traceability Map
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Select any phase to inspect its paired verification/validation
                  gate.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Verification ↔ Validation
              </span>
            </div>

            <div className="space-y-3">
              {[1, 2, 3].map((level) => {
                const left = leftStages.find((s) => s.level === level);
                const right = rightStages.find((s) => s.level === level);
                if (!left || !right) return null;

                const indentClass =
                  level === 1
                    ? 'px-0'
                    : level === 2
                      ? 'sm:px-6'
                      : 'sm:px-12';

                return (
                  <div
                    key={level}
                    className={`grid grid-cols-1 sm:grid-cols-11 gap-2 items-center ${indentClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedStageId(left.id)}
                      className={`sm:col-span-5 text-left px-3.5 py-2.5 rounded-md border transition-colors cursor-pointer ${
                        isHighlighted(left.id)
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-mono opacity-80">
                        Verification · Level {level}
                      </div>
                      <div className="text-xs font-semibold mt-0.5 truncate">
                        {left.title}
                      </div>
                    </button>

                    <div className="hidden sm:flex sm:col-span-1 items-center justify-center">
                      <div className="w-full border-t border-dashed border-slate-400" />
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedStageId(right.id)}
                      className={`sm:col-span-5 text-left px-3.5 py-2.5 rounded-md border transition-colors cursor-pointer ${
                        isHighlighted(right.id)
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-mono opacity-80">
                        Validation · Level {level}
                      </div>
                      <div className="text-xs font-semibold mt-0.5 truncate">
                        {right.title}
                      </div>
                    </button>
                  </div>
                );
              })}

              {buildStage && (
                <div className="sm:px-24 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedStageId(buildStage.id)}
                    className={`w-full text-center px-4 py-2.5 rounded-md border transition-colors cursor-pointer ${
                      selectedStage.id === buildStage.id
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="text-[11px] font-mono opacity-80">
                      Apex · Implementation
                    </div>
                    <div className="text-xs font-semibold mt-0.5">
                      {buildStage.title}
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Selected Stage Detail Panel */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-6">
            <div className="flex items-baseline justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-blue-700">
                  {selectedStage.side.toUpperCase()} GATE · {selectedStage.refs}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mt-1">
                  {selectedStage.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500">
                {selectedStage.owner}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Reviewed Stage Artifacts
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {selectedStage.artifacts.map((art) => (
                    <li key={art} className="flex items-start gap-2">
                      <span className="font-mono text-slate-400 select-none">
                        -
                      </span>
                      <span>{art}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {pairedStage && pairedStage.id !== selectedStage.id && (
                <div className="pt-3 border-t border-slate-200">
                  <div className="text-xs text-slate-500">
                    Paired V-Model Counterpart
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {pairedStage.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStageId(pairedStage.id)}
                      className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Inspect Counterpart
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* L1.2 Weighted Decision Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                L1.2 Criteria Weights
              </h3>
              <button
                type="button"
                onClick={resetWeights}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Baseline</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Adjust criterion weights to test process-model sensitivity.
              Baseline total = 100%.
            </p>

            <div className="space-y-3">
              {DECISION_CRITERIA.map((crit) => (
                <div key={crit.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label
                      htmlFor={`weight-${crit.key}`}
                      className="font-medium text-slate-700"
                    >
                      {crit.label}
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {weights[crit.key]}%
                    </span>
                  </div>
                  <input
                    id={`weight-${crit.key}`}
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={weights[crit.key]}
                    onChange={(e) =>
                      setWeights((prev) => ({
                        ...prev,
                        [crit.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-500">Active Sum (normalized)</span>
              <span
                className={`font-semibold tabular-nums ${
                  totalWeight === 100 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {totalWeight}%
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Process Model Weighted Fit Ranking (Scale 1–5)
              </h3>
              <span className="text-xs font-mono text-slate-500">
                sum(weight × score)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Rank</th>
                    <th className="py-2.5 px-4">Model</th>
                    <th className="py-2.5 px-3 text-right">Trace</th>
                    <th className="py-2.5 px-3 text-right">Risk</th>
                    <th className="py-2.5 px-3 text-right">Adapt</th>
                    <th className="py-2.5 px-3 text-right">Docs</th>
                    <th className="py-2.5 px-3 text-right">Speed</th>
                    <th className="py-2.5 px-4 text-right">Weighted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {rankedModels.map((row, idx) => (
                    <tr
                      key={row.model}
                      className={idx === 0 ? 'bg-blue-50/40' : 'hover:bg-slate-50'}
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-500 tabular-nums">
                        #{idx + 1}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {row.model}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {row.note}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.scores.traceability}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.scores.riskControl}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.scores.adaptability}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.scores.documentation}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                        {row.scores.deliverySpeed}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums text-blue-700">
                        {row.weightedScore.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* L1.4 Requirements & Modules 1–5 Curriculum Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                L1.4 System Requirements
              </h3>
              <div className="inline-flex items-center gap-1 p-0.5 bg-slate-200/70 rounded">
                <button
                  type="button"
                  onClick={() => setReqTab('functional')}
                  className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                    reqTab === 'functional'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Functional (10)
                </button>
                <button
                  type="button"
                  onClick={() => setReqTab('nonFunctional')}
                  className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                    reqTab === 'nonFunctional'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Non-Functional (5)
                </button>
              </div>
            </div>

            <ul className="divide-y divide-slate-200">
              {REQUIREMENTS_LIST[reqTab].map((req) => (
                <li
                  key={req.id}
                  className="px-4 py-2.5 text-xs flex items-baseline gap-3"
                >
                  <span className="font-mono font-semibold text-blue-700 shrink-0 tabular-nums">
                    {req.id}
                  </span>
                  <span className="text-slate-700 leading-relaxed">
                    {req.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Case 55 Academic Modules &amp; Labs (T1–T5 / L1–L5)
              </h3>
              <div className="inline-flex items-center gap-1 p-0.5 bg-slate-200/70 rounded">
                {MODULE_CURRICULUM.map((mod) => (
                  <button
                    key={mod.moduleNumber}
                    type="button"
                    onClick={() => setActiveModule(mod.moduleNumber)}
                    className={`px-2.5 py-1 text-xs font-mono font-medium rounded cursor-pointer transition-colors ${
                      activeModule === mod.moduleNumber
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    M{mod.moduleNumber}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5">
              <h4 className="text-base font-semibold text-slate-900 mb-4">
                Module {currentModule.moduleNumber}: {currentModule.title}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-xs font-mono font-semibold text-slate-500 mb-2">
                    Theory Specifications
                  </div>
                  <ul className="space-y-3">
                    {currentModule.theory.map((t) => (
                      <li
                        key={t.code}
                        className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-blue-700">
                            {t.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500">{t.level}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900 mt-0.5">
                          {t.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {t.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-xs font-mono font-semibold text-slate-500 mb-2">
                    Practical Labs
                  </div>
                  <ul className="space-y-3">
                    {currentModule.labs.map((l) => (
                      <li
                        key={l.code}
                        className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-emerald-700">
                            {l.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-500">{l.level}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900 mt-0.5">
                          {l.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {l.summary}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
