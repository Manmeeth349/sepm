export type VisitStatus = 'Scheduled' | 'Completed' | 'Missed';

export type VisitType =
  | 'Screening'
  | 'Baseline'
  | 'Follow-Up'
  | 'Adverse Event'
  | 'Closeout';

export interface VisitInput {
  participant_code?: unknown;
  visit_date?: unknown;
  status?: unknown;
  visit_type?: unknown;
  notes?: unknown;
}

export interface VisitRecord {
  participant_code: string;
  visit_date: string;
  status: VisitStatus;
  visit_type: VisitType;
  notes: string;
  updated_at: string;
}

export interface FieldChange {
  field: string;
  old: string;
  new: string;
}

export interface AuditEntry {
  id: string;
  event: 'CREATE' | 'UPDATE';
  record_id: string;
  timestamp: string;
  fields?: string[];
  changes?: FieldChange[];
}

export interface ValidationErrors {
  participant_code?: string;
  visit_date?: string;
  status?: string;
  visit_type?: string;
  notes?: string;
}

export const ALLOWED_STATUSES: readonly VisitStatus[] = [
  'Scheduled',
  'Completed',
  'Missed',
];

export const ALLOWED_VISIT_TYPES: readonly VisitType[] = [
  'Screening',
  'Baseline',
  'Follow-Up',
  'Adverse Event',
  'Closeout',
];

const PARTICIPANT_REGEX = /^ST-[0-9]{3,6}$/;
const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidIsoCalendarDate(dateStr: string): boolean {
  const match = DATE_REGEX.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function getTodayUtcDateString(referenceNow: Date = new Date()): string {
  return referenceNow.toISOString().slice(0, 10);
}

export function validateVisit(
  data: VisitInput,
  referenceNow: Date = new Date()
): ValidationErrors {
  const errors: ValidationErrors = {};

  const pid =
    typeof data.participant_code === 'string'
      ? data.participant_code.trim()
      : '';
  const vdate =
    typeof data.visit_date === 'string' ? data.visit_date.trim() : '';
  const status = typeof data.status === 'string' ? data.status.trim() : '';
  const visitType =
    data.visit_type === undefined || data.visit_type === null
      ? 'Follow-Up'
      : typeof data.visit_type === 'string'
        ? data.visit_type.trim()
        : '';
  const notes = typeof data.notes === 'string' ? data.notes.trim() : '';

  if (!PARTICIPANT_REGEX.test(pid)) {
    errors.participant_code = 'Use ST- followed by 3 to 6 digits.';
  }

  if (!isValidIsoCalendarDate(vdate)) {
    errors.visit_date = 'Use a valid YYYY-MM-DD date.';
  } else {
    const todayIso = getTodayUtcDateString(referenceNow);
    if (vdate > todayIso) {
      errors.visit_date = 'Date cannot be in the future.';
    }
  }

  if (!ALLOWED_STATUSES.includes(status as VisitStatus)) {
    errors.status = 'Choose Scheduled, Completed or Missed.';
  }

  if (
    visitType !== '' &&
    !ALLOWED_VISIT_TYPES.includes(visitType as VisitType)
  ) {
    errors.visit_type =
      'Choose Screening, Baseline, Follow-Up, Adverse Event or Closeout.';
  }

  // L5.4 remediation: enforce length limits on free-text notes
  if (notes.length > 240) {
    errors.notes = 'Synthetic study note must be 240 characters or fewer.';
  }

  return errors;
}

export interface UnitTestResult {
  id: string;
  name: string;
  requirementRef: string;
  passed: boolean;
  durationMs: number;
  assertion: string;
  error?: string;
}

export function runValidationTestSuite(): UnitTestResult[] {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000)
    .toISOString()
    .slice(0, 10);

  const cases: Array<{
    id: string;
    name: string;
    requirementRef: string;
    assertion: string;
    check: () => { ok: boolean; detail?: string };
  }> = [
    {
      id: 'TC-01',
      name: 'test_valid_record',
      requirementRef: 'FR-01, FR-02, FR-06, FR-07',
      assertion: 'Valid synthetic record returns 0 validation errors',
      check: () => {
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: '2025-01-15',
          status: 'Completed',
        });
        const ok = Object.keys(res).length === 0;
        return { ok, detail: ok ? undefined : JSON.stringify(res) };
      },
    },
    {
      id: 'TC-02',
      name: 'test_invalid_participant_code',
      requirementRef: 'FR-01',
      assertion: 'Malformed participant_code ("123") is rejected',
      check: () => {
        const res = validateVisit({
          participant_code: '123',
          visit_date: '2025-01-15',
          status: 'Completed',
        });
        const ok = 'participant_code' in res;
        return { ok, detail: res.participant_code };
      },
    },
    {
      id: 'TC-03',
      name: 'test_invalid_date_format',
      requirementRef: 'FR-03',
      assertion: 'Non-ISO date ("15-01-2025") is rejected',
      check: () => {
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: '15-01-2025',
          status: 'Completed',
        });
        const ok = 'visit_date' in res;
        return { ok, detail: res.visit_date };
      },
    },
    {
      id: 'TC-04',
      name: 'test_blank_status',
      requirementRef: 'FR-06',
      assertion: 'Blank visit status is rejected',
      check: () => {
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: '2025-01-15',
          status: '',
        });
        const ok = 'status' in res;
        return { ok, detail: res.status };
      },
    },
    {
      id: 'TC-05',
      name: 'test_invalid_status',
      requirementRef: 'FR-06',
      assertion: 'Out-of-vocabulary status ("Unknown") is rejected',
      check: () => {
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: '2025-01-15',
          status: 'Unknown',
        });
        const ok = 'status' in res;
        return { ok, detail: res.status };
      },
    },
    {
      id: 'TC-06',
      name: 'test_blank_id',
      requirementRef: 'FR-01',
      assertion: 'Blank participant_code is rejected',
      check: () => {
        const res = validateVisit({
          participant_code: '',
          visit_date: '2025-01-15',
          status: 'Scheduled',
        });
        const ok = 'participant_code' in res;
        return { ok, detail: res.participant_code };
      },
    },
    {
      id: 'TC-07',
      name: 'test_future_date',
      requirementRef: 'FR-04',
      assertion: `Future visit_date (${tomorrow}) is rejected by policy`,
      check: () => {
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: tomorrow,
          status: 'Scheduled',
        });
        const ok = 'visit_date' in res;
        return { ok, detail: res.visit_date };
      },
    },
    {
      id: 'TC-08',
      name: 'test_audit_validator_callable',
      requirementRef: 'FR-09, FR-10, AU-01',
      assertion: 'Validation engine callable and rejects oversized notes (>240 chars)',
      check: () => {
        const longNote = 'x'.repeat(241);
        const res = validateVisit({
          participant_code: 'ST-123',
          visit_date: '2025-01-15',
          status: 'Completed',
          notes: longNote,
        });
        const ok = typeof validateVisit === 'function' && 'notes' in res;
        return { ok, detail: res.notes };
      },
    },
  ];

  return cases.map((tc) => {
    const start = performance.now();
    const outcome = tc.check();
    const durationMs = Number((performance.now() - start).toFixed(3));
    return {
      id: tc.id,
      name: tc.name,
      requirementRef: tc.requirementRef,
      passed: outcome.ok,
      durationMs,
      assertion: tc.assertion,
      error: outcome.ok ? undefined : outcome.detail,
    };
  });
}
