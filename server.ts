import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  type AuditEntry,
  type FieldChange,
  type VisitRecord,
  type VisitStatus,
  type VisitType,
  runValidationTestSuite,
  validateVisit,
} from './src/lib/visitValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Synthetic seed records (FR-01..FR-10, AU-01 demo baseline — never real patient data)
const records = new Map<string, VisitRecord>([
  [
    'ST-101',
    {
      participant_code: 'ST-101',
      visit_date: '2026-02-14',
      status: 'Completed',
      visit_type: 'Baseline',
      notes: 'Synthetic baseline vitals captured within protocol window.',
      updated_at: '2026-02-14T09:15:00.000Z',
    },
  ],
  [
    'ST-102',
    {
      participant_code: 'ST-102',
      visit_date: '2026-03-04',
      status: 'Scheduled',
      visit_type: 'Follow-Up',
      notes: 'Synthetic Week-4 follow-up visit scheduled by coordinator.',
      updated_at: '2026-03-04T11:30:00.000Z',
    },
  ],
  [
    'ST-104',
    {
      participant_code: 'ST-104',
      visit_date: '2026-03-19',
      status: 'Missed',
      visit_type: 'Follow-Up',
      notes: 'Synthetic visit missed; follow-up reschedule logged.',
      updated_at: '2026-03-19T14:05:00.000Z',
    },
  ],
  [
    'ST-108',
    {
      participant_code: 'ST-108',
      visit_date: '2026-04-02',
      status: 'Completed',
      visit_type: 'Adverse Event',
      notes: 'Synthetic mild headache event documented for QA verification.',
      updated_at: '2026-04-02T16:40:00.000Z',
    },
  ],
]);

const audit: AuditEntry[] = [
  {
    id: 'AU-0001',
    event: 'CREATE',
    record_id: 'ST-101',
    timestamp: '2026-02-14T09:15:00.000Z',
    fields: ['participant_code', 'visit_date', 'status', 'visit_type', 'notes'],
  },
  {
    id: 'AU-0002',
    event: 'CREATE',
    record_id: 'ST-102',
    timestamp: '2026-03-04T11:30:00.000Z',
    fields: ['participant_code', 'visit_date', 'status', 'visit_type', 'notes'],
  },
  {
    id: 'AU-0003',
    event: 'CREATE',
    record_id: 'ST-104',
    timestamp: '2026-03-19T14:05:00.000Z',
    fields: ['participant_code', 'visit_date', 'status', 'visit_type', 'notes'],
  },
  {
    id: 'AU-0004',
    event: 'UPDATE',
    record_id: 'ST-104',
    timestamp: '2026-03-20T08:12:00.000Z',
    changes: [{field: 'status', old: 'Scheduled', new: 'Missed'}],
  },
  {
    id: 'AU-0005',
    event: 'CREATE',
    record_id: 'ST-108',
    timestamp: '2026-04-02T16:40:00.000Z',
    fields: ['participant_code', 'visit_date', 'status', 'visit_type', 'notes'],
  },
];

function nextAuditId(): string {
  const num = audit.length + 1;
  return `AU-${String(num).padStart(4, '0')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '32kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'online',
      mode: 'synthetic-demo',
      records_count: records.size,
      audit_count: audit.length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/visits', (_req, res) => {
    const list = Array.from(records.values()).sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
    res.json({ok: true, records: list});
  });

  app.post('/api/visit', (req, res) => {
    const body =
      req.body && typeof req.body === 'object' ? req.body : {};
    const errors = validateVisit(body);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ok: false, errors});
      return;
    }

    const participantCode = String(body.participant_code).trim();
    if (records.has(participantCode)) {
      res.status(409).json({
        ok: false,
        errors: {
          participant_code:
            'Participant code already exists. Use Edit to update the existing visit record.',
        },
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const record: VisitRecord = {
      participant_code: participantCode,
      visit_date: String(body.visit_date).trim(),
      status: String(body.status).trim() as VisitStatus,
      visit_type: (typeof body.visit_type === 'string' && body.visit_type.trim()
        ? body.visit_type.trim()
        : 'Follow-Up') as VisitType,
      notes: typeof body.notes === 'string' ? body.notes.trim() : '',
      updated_at: nowIso,
    };

    records.set(participantCode, record);
    audit.push({
      id: nextAuditId(),
      event: 'CREATE',
      record_id: participantCode,
      timestamp: nowIso,
      fields: ['participant_code', 'visit_date', 'status', 'visit_type', 'notes'],
    });

    // L5.4 remediation: log only non-sensitive metadata
    console.info(`[audit] CREATE record_id=${participantCode}`);
    res.status(201).json({ok: true, record});
  });

  app.put('/api/visit/:recordId', (req, res) => {
    const recordId = req.params.recordId;
    const existing = records.get(recordId);
    if (!existing) {
      res.status(404).json({ok: false, error: 'Record not found'});
      return;
    }

    const body =
      req.body && typeof req.body === 'object' ? req.body : {};
    const mergedInput = {
      participant_code: recordId,
      visit_date:
        body.visit_date !== undefined ? body.visit_date : existing.visit_date,
      status: body.status !== undefined ? body.status : existing.status,
      visit_type:
        body.visit_type !== undefined ? body.visit_type : existing.visit_type,
      notes: body.notes !== undefined ? body.notes : existing.notes,
    };

    const errors = validateVisit(mergedInput);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ok: false, errors});
      return;
    }

    const nowIso = new Date().toISOString();
    const updated: VisitRecord = {
      participant_code: recordId,
      visit_date: String(mergedInput.visit_date).trim(),
      status: String(mergedInput.status).trim() as VisitStatus,
      visit_type: String(mergedInput.visit_type).trim() as VisitType,
      notes:
        typeof mergedInput.notes === 'string'
          ? mergedInput.notes.trim()
          : '',
      updated_at: nowIso,
    };

    const changes: FieldChange[] = [];
    const trackedFields: Array<keyof Omit<VisitRecord, 'updated_at'>> = [
      'visit_date',
      'status',
      'visit_type',
      'notes',
    ];
    for (const field of trackedFields) {
      if (existing[field] !== updated[field]) {
        changes.push({
          field,
          old: existing[field],
          new: updated[field],
        });
      }
    }

    records.set(recordId, updated);
    audit.push({
      id: nextAuditId(),
      event: 'UPDATE',
      record_id: recordId,
      timestamp: nowIso,
      changes,
    });

    console.info(
      `[audit] UPDATE record_id=${recordId} changed_fields=${changes.length}`
    );
    res.status(200).json({ok: true, record: updated});
  });

  app.get('/api/audit', (_req, res) => {
    res.json([...audit].reverse());
  });

  app.post('/api/tests/run', (_req, res) => {
    const started = performance.now();
    const results = runValidationTestSuite();
    const totalDurationMs = Number((performance.now() - started).toFixed(3));
    const passedCount = results.filter((r) => r.passed).length;

    res.json({
      ok: passedCount === results.length,
      executed_at: new Date().toISOString(),
      total: results.length,
      passed: passedCount,
      failed: results.length - passedCount,
      duration_ms: totalDurationMs,
      results,
    });
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Case 55 Clinical Trial Data Capture running on http://0.0.0.0:${PORT}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
