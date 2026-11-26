import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileEdit,
  History,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  type FormEvent,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ALLOWED_STATUSES,
  ALLOWED_VISIT_TYPES,
  type AuditEntry,
  type ValidationErrors,
  type VisitRecord,
  type VisitStatus,
  type VisitType,
  getTodayUtcDateString,
  validateVisit,
} from '../lib/visitValidation.ts';

interface VisitWorkbenchProps {
  participantInputRef: RefObject<HTMLInputElement | null>;
  onHighlightForm?: number;
}

interface HealthSnapshot {
  status: string;
  mode: string;
  records_count: number;
  audit_count: number;
  timestamp: string;
  latencyMs: number;
}

type WorkbenchTab = 'records' | 'audit' | 'health';

export function VisitWorkbench({
  participantInputRef,
  onHighlightForm,
}: VisitWorkbenchProps) {
  const [records, setRecords] = useState<VisitRecord[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<WorkbenchTab>('records');
  const [editingCode, setEditingCode] = useState<string | null>(null);

  const [participantCode, setParticipantCode] = useState<string>('');
  const [visitDate, setVisitDate] = useState<string>(getTodayUtcDateString());
  const [visitType, setVisitType] = useState<VisitType>('Follow-Up');
  const [status, setStatus] = useState<string>('Completed');
  const [notes, setNotes] = useState<string>('');

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [submitState, setSubmitState] = useState<{
    type: 'success' | 'error';
    message: string;
    httpCode?: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'CREATE' | 'UPDATE'>(
    'ALL'
  );
  const [healthSnapshot, setHealthSnapshot] = useState<HealthSnapshot | null>(
    null
  );
  const [probingHealth, setProbingHealth] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);

  const fetchWorkbenchData = useCallback(async () => {
    try {
      setLoadError(null);
      const [visitsRes, auditRes] = await Promise.all([
        fetch('/api/visits'),
        fetch('/api/audit'),
      ]);
      if (!visitsRes.ok || !auditRes.ok) {
        throw new Error('Unable to load visit records from backend API.');
      }
      const visitsJson = (await visitsRes.json()) as {
        ok: boolean;
        records: VisitRecord[];
      };
      const auditJson = (await auditRes.json()) as AuditEntry[];
      setRecords(visitsJson.records);
      setAuditEntries(auditJson);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load workbench data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const probeHealth = useCallback(async () => {
    setProbingHealth(true);
    const started = performance.now();
    try {
      const res = await fetch('/api/health');
      const data = (await res.json()) as Omit<HealthSnapshot, 'latencyMs'>;
      const latencyMs = Number((performance.now() - started).toFixed(1));
      setHealthSnapshot({...data, latencyMs});
    } catch {
      setHealthSnapshot(null);
    } finally {
      setProbingHealth(false);
    }
  }, []);

  useEffect(() => {
    void fetchWorkbenchData();
    void probeHealth();
  }, [fetchWorkbenchData, probeHealth]);

  useEffect(() => {
    if (onHighlightForm && onHighlightForm > 0) {
      setEditingCode(null);
      setParticipantCode('');
      setVisitDate(getTodayUtcDateString());
      setVisitType('Follow-Up');
      setStatus('Completed');
      setNotes('');
      setFieldErrors({});
      setSubmitState(null);
    }
  }, [onHighlightForm]);

  const resetForm = () => {
    setEditingCode(null);
    setParticipantCode('');
    setVisitDate(getTodayUtcDateString());
    setVisitType('Follow-Up');
    setStatus('Completed');
    setNotes('');
    setFieldErrors({});
    setSubmitState(null);
  };

  const applyPreset = (
    preset: 'valid' | 'malformed' | 'future' | 'blank-status'
  ) => {
    setEditingCode(null);
    setSubmitState(null);
    setFieldErrors({});
    if (preset === 'valid') {
      const randomDigits = Math.floor(200 + Math.random() * 700);
      setParticipantCode(`ST-${randomDigits}`);
      setVisitDate('2026-01-15');
      setVisitType('Baseline');
      setStatus('Completed');
      setNotes('Synthetic protocol baseline check.');
    } else if (preset === 'malformed') {
      setParticipantCode('123');
      setVisitDate('2026-01-15');
      setVisitType('Follow-Up');
      setStatus('Completed');
      setNotes('Expected rejection: participant_code missing ST- prefix.');
    } else if (preset === 'future') {
      setParticipantCode('ST-777');
      setVisitDate('2099-12-31');
      setVisitType('Follow-Up');
      setStatus('Scheduled');
      setNotes('Expected rejection: future visit date.');
    } else {
      setParticipantCode('ST-778');
      setVisitDate('2026-01-15');
      setVisitType('Follow-Up');
      setStatus('');
      setNotes('Expected rejection: missing visit status.');
    }
  };

  const startEditing = (record: VisitRecord) => {
    setEditingCode(record.participant_code);
    setParticipantCode(record.participant_code);
    setVisitDate(record.visit_date);
    setVisitType(record.visit_type);
    setStatus(record.status);
    setNotes(record.notes);
    setFieldErrors({});
    setSubmitState(null);
    participantInputRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitState(null);

    const payload = {
      participant_code: participantCode,
      visit_date: visitDate,
      visit_type: visitType,
      status,
      notes,
    };

    const clientErrors = validateVisit(payload);
    setFieldErrors(clientErrors);

    setSubmitting(true);
    try {
      const endpoint = editingCode
        ? `/api/visit/${encodeURIComponent(editingCode)}`
        : '/api/visit';
      const method = editingCode ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      const body = (await res.json()) as {
        ok: boolean;
        errors?: ValidationErrors;
        error?: string;
        record?: VisitRecord;
      };

      if (!res.ok || !body.ok) {
        if (body.errors) {
          setFieldErrors(body.errors);
        }
        setSubmitState({
          type: 'error',
          httpCode: res.status,
          message:
            body.error ||
            'Validation rejected input. Review highlighted fields below.',
        });
        return;
      }

      setFieldErrors({});
      setSubmitState({
        type: 'success',
        httpCode: res.status,
        message: editingCode
          ? `Updated ${editingCode} and logged field diffs to AU-01.`
          : `Created ${body.record?.participant_code} and logged CREATE event to AU-01.`,
      });

      if (editingCode) {
        setEditingCode(null);
      }
      await Promise.all([fetchWorkbenchData(), probeHealth()]);
    } catch {
      setSubmitState({
        type: 'error',
        message: 'Network error communicating with /api/visit.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.participant_code.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.visit_type.toLowerCase().includes(q) ||
        r.visit_date.includes(q)
    );
  }, [records, searchQuery]);

  const filteredAudit = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditEntries.filter((entry) => {
      if (auditFilter !== 'ALL' && entry.event !== auditFilter) return false;
      if (!q) return true;
      return (
        entry.record_id.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.event.toLowerCase().includes(q)
      );
    });
  }, [auditEntries, auditFilter, searchQuery]);

  const statusTone = (val: VisitStatus) => {
    if (val === 'Completed') return 'text-emerald-700';
    if (val === 'Scheduled') return 'text-blue-700';
    return 'text-rose-700';
  };

  const statusGlyph = (val: VisitStatus) => {
    if (val === 'Completed') return '✓';
    if (val === 'Scheduled') return '○';
    return '✕';
  };

  const curlSnippet = `curl -X POST http://127.0.0.1:3000/api/visit \\
  -H "Content-Type: application/json" \\
  -d '{"participant_code":"ST-123","visit_date":"2026-01-15","status":"Completed"}'`;

  const copyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlSnippet);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <section id="workbench" className="py-12 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono text-slate-500 mb-1">
              01. Live Prototype · FR-01 to FR-10 · AU-01
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Visit Form Validation &amp; Audit Trail Workbench
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-600 tabular-nums">
            <span>
              Records: <strong className="text-slate-900">{records.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Audit Events:{' '}
              <strong className="text-slate-900">{auditEntries.length}</strong>
            </span>
            {healthSnapshot && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700">
                  ● API {healthSnapshot.status} ({healthSnapshot.latencyMs} ms)
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Capture & Edit Form */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {editingCode
                    ? `Edit Visit Record (${editingCode})`
                    : 'Capture Synthetic Visit'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editingCode
                    ? 'PUT /api/visit/:recordId — diffs logged to AU-01'
                    : 'POST /api/visit — validated before persistence'}
                </p>
              </div>
              {editingCode && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="mb-5">
              <div className="text-xs font-medium text-slate-600 mb-2">
                Quick Synthetic Test Presets (FR-01 to FR-06)
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset('valid')}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Valid Record
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('malformed')}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Malformed Code
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('future')}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Future Date
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('blank-status')}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Blank Status
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="participant_code"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Participant Code (FR-01)
                </label>
                <input
                  ref={participantInputRef}
                  id="participant_code"
                  name="participant_code"
                  type="text"
                  value={participantCode}
                  disabled={Boolean(editingCode)}
                  onChange={(e) => setParticipantCode(e.target.value)}
                  placeholder="ST-123"
                  className={`w-full px-3 py-2 text-sm font-mono rounded-md border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-500 ${
                    fieldErrors.participant_code
                      ? 'border-rose-600'
                      : 'border-slate-300'
                  }`}
                />
                {fieldErrors.participant_code ? (
                  <p className="mt-1 text-xs text-rose-700 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{fieldErrors.participant_code}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    Pattern: <span className="font-mono">ST-</span> followed by
                    3 to 6 digits.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="visit_date"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Visit Date (FR-02, FR-03, FR-04)
                  </label>
                  <input
                    id="visit_date"
                    name="visit_date"
                    type="text"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    placeholder="YYYY-MM-DD"
                    className={`w-full px-3 py-2 text-sm font-mono rounded-md border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                      fieldErrors.visit_date
                        ? 'border-rose-600'
                        : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.visit_date && (
                    <p className="mt-1 text-xs text-rose-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.visit_date}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="visit_status"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Visit Status (FR-06)
                  </label>
                  <select
                    id="visit_status"
                    name="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                      fieldErrors.status
                        ? 'border-rose-600'
                        : 'border-slate-300'
                    }`}
                  >
                    <option value="">Select status...</option>
                    {ALLOWED_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.status && (
                    <p className="mt-1 text-xs text-rose-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.status}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="visit_type"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Visit Type (FR-05)
                </label>
                <select
                  id="visit_type"
                  name="visit_type"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value as VisitType)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {ALLOWED_VISIT_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="visit_notes"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Synthetic Study Note (L5.4 bounded)
                  </label>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {notes.length}/240
                  </span>
                </div>
                <textarea
                  id="visit_notes"
                  name="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional synthetic observation (no real patient identifiers)..."
                  className={`w-full px-3 py-2 text-sm rounded-md border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                    fieldErrors.notes ? 'border-rose-600' : 'border-slate-300'
                  }`}
                />
                {fieldErrors.notes && (
                  <p className="mt-1 text-xs text-rose-700 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{fieldErrors.notes}</span>
                  </p>
                )}
              </div>

              {submitState && (
                <div
                  role="status"
                  className={`p-3 rounded-md border text-xs flex items-start gap-2 ${
                    submitState.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  )}
                  <div>
                    {submitState.httpCode && (
                      <span className="font-mono font-semibold mr-1.5">
                        HTTP {submitState.httpCode}
                      </span>
                    )}
                    <span>{submitState.message}</span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  {submitting
                    ? 'Validating...'
                    : editingCode
                      ? 'Save Update'
                      : 'Submit Visit'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Records, Audit Trail & Health Console */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Workbench Views"
                className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-md self-start"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'records'}
                  onClick={() => setActiveTab('records')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'records'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Visit Records</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'audit'}
                  onClick={() => setActiveTab('audit')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'audit'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Audit Trail (AU-01)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'health'}
                  onClick={() => setActiveTab('health')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === 'health'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>API &amp; Health</span>
                </button>
              </div>

              {activeTab !== 'health' && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter ST-code or status..."
                    aria-label="Filter records or audit entries"
                    className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 w-full sm:w-52"
                  />
                </div>
              )}
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="h-10 bg-slate-100 rounded animate-pulse"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="p-6 text-sm text-rose-700 flex items-center justify-between gap-4">
                <span>{loadError}</span>
                <button
                  type="button"
                  onClick={() => void fetchWorkbenchData()}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : activeTab === 'records' ? (
              <div className="overflow-x-auto">
                {filteredRecords.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-600">
                      No synthetic visit records match your filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        applyPreset('valid');
                      }}
                      className="mt-3 px-3 py-1.5 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      Reset Filter &amp; Load Sample Preset
                    </button>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                        <th className="py-2.5 px-4">Code</th>
                        <th className="py-2.5 px-4">Visit Date</th>
                        <th className="py-2.5 px-4">Type</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredRecords.map((rec) => (
                        <tr
                          key={rec.participant_code}
                          className={`hover:bg-slate-50 transition-colors ${
                            editingCode === rec.participant_code
                              ? 'bg-blue-50/50'
                              : ''
                          }`}
                        >
                          <td className="py-2.5 px-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {rec.participant_code}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                            {rec.visit_date}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-700">
                            {rec.visit_type}
                          </td>
                          <td className="py-2.5 px-4 text-xs font-medium">
                            <span className={statusTone(rec.status)}>
                              {statusGlyph(rec.status)} {rec.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => startEditing(rec)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-blue-700 bg-slate-100 hover:bg-blue-50 rounded transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <FileEdit className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : activeTab === 'audit' ? (
              <div>
                <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-white">
                  <span className="text-xs text-slate-500">
                    Immutable event stream (FR-09, FR-10, NFR-02)
                  </span>
                  <div className="inline-flex items-center gap-1">
                    {(['ALL', 'CREATE', 'UPDATE'] as const).map((ev) => (
                      <button
                        key={ev}
                        type="button"
                        onClick={() => setAuditFilter(ev)}
                        className={`px-2.5 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
                          auditFilter === ev
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {ev}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAudit.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-600">
                    No audit entries match the current filter.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-200 max-h-[420px] overflow-y-auto">
                    {filteredAudit.map((entry) => (
                      <li key={entry.id} className="p-4 hover:bg-slate-50">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-mono">
                            <span className="font-semibold text-slate-900">
                              {entry.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                entry.event === 'CREATE'
                                  ? 'font-semibold text-emerald-700'
                                  : 'font-semibold text-blue-700'
                              }
                            >
                              {entry.event}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-800">
                              {entry.record_id}
                            </span>
                          </div>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {entry.timestamp}
                          </span>
                        </div>

                        {entry.fields && (
                          <p className="mt-1.5 text-xs text-slate-600 font-mono">
                            Captured fields: {entry.fields.join(', ')}
                          </p>
                        )}

                        {entry.changes && entry.changes.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {entry.changes.map((chg, idx) => (
                              <div
                                key={`${entry.id}-${chg.field}-${idx}`}
                                className="text-xs font-mono bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-slate-700"
                              >
                                <span className="font-semibold text-slate-900">
                                  {chg.field}
                                </span>
                                :{' '}
                                <span className="text-rose-700">
                                  &quot;{chg.old}&quot;
                                </span>{' '}
                                →{' '}
                                <span className="text-emerald-700">
                                  &quot;{chg.new}&quot;
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {entry.changes && entry.changes.length === 0 && (
                          <p className="mt-1.5 text-xs text-slate-500">
                            Update submitted with no modified field values.
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Live Health &amp; Latency Probe (NFR-01 &lt; 2.0s)
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Calls <span className="font-mono">GET /api/health</span>{' '}
                      and measures round-trip response time.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void probeHealth()}
                    disabled={probingHealth}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        probingHealth ? 'animate-spin' : ''
                      }`}
                    />
                    <span>Run Health Probe</span>
                  </button>
                </div>

                {healthSnapshot && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                      <div className="text-xs text-slate-500">Status</div>
                      <div className="text-sm font-mono font-semibold text-emerald-700 mt-1">
                        ● {healthSnapshot.status}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                      <div className="text-xs text-slate-500">Latency</div>
                      <div className="text-sm font-mono font-semibold text-slate-900 mt-1 tabular-nums">
                        {healthSnapshot.latencyMs} ms
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                      <div className="text-xs text-slate-500">Threshold</div>
                      <div className="text-sm font-mono font-semibold text-slate-900 mt-1 tabular-nums">
                        &lt; 2000 ms
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                      <div className="text-xs text-slate-500">Mode</div>
                      <div className="text-sm font-mono font-semibold text-slate-900 mt-1">
                        synthetic
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">
                      Appendix C Verification Request (curl)
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyCurl()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedCurl ? 'Copied' : 'Copy command'}</span>
                    </button>
                  </div>
                  <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-md text-xs font-mono overflow-x-auto leading-relaxed">
                    {curlSnippet}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
