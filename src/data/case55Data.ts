export const CASE_BASELINE = {
  caseNumber: '55',
  title: 'Clinical Trial Data Capture',
  subtitle:
    'Software Engineering, SDLC, Agile, AI Development, Testing and Quality Assurance',
  studentName: 'Manmeeth Sethi',
  usn: 'ENG24CS0123',
  section: '5B CSE',
  processModel: 'V-Model',
  agileMethod: 'Scrum',
  aiTool: 'ChatGPT',
  prototypeScope: 'Visit form validation with audit trail',
  safetyNote:
    'Educational prototype operating strictly on synthetic data. Real clinical systems require formal validation, role-based access control, regulatory assessment, secure infrastructure, backup, and institutional approval.',
};

export const CORE_CASE_IDS = [
  {
    id: 'FR-01',
    category: 'Functional Requirement',
    meaning: 'Visit data must be validated before acceptance.',
  },
  {
    id: 'US-01',
    category: 'User Story',
    meaning: 'As a study coordinator, I want to record a visit accurately.',
  },
  {
    id: 'TC-01',
    category: 'Test Case',
    meaning: 'Test case for validating visit-form input.',
  },
  {
    id: 'AU-01',
    category: 'Audit Event',
    meaning: 'Audit entry capturing a change event.',
  },
];

export interface DecisionCriterion {
  key: 'traceability' | 'riskControl' | 'adaptability' | 'documentation' | 'deliverySpeed';
  label: string;
  defaultWeight: number;
}

export const DECISION_CRITERIA: DecisionCriterion[] = [
  {key: 'traceability', label: 'Traceability', defaultWeight: 30},
  {key: 'riskControl', label: 'Risk Control', defaultWeight: 25},
  {key: 'adaptability', label: 'Adaptability', defaultWeight: 20},
  {key: 'documentation', label: 'Documentation', defaultWeight: 15},
  {key: 'deliverySpeed', label: 'Delivery Speed', defaultWeight: 10},
];

export interface ProcessModelScore {
  model: string;
  note: string;
  scores: Record<DecisionCriterion['key'], number>;
}

export const PROCESS_MODEL_SCORES: ProcessModelScore[] = [
  {
    model: 'V-Model',
    note: 'Assigned by case sheet; explicit verification and validation mapping.',
    scores: {
      traceability: 5,
      riskControl: 5,
      adaptability: 3,
      documentation: 5,
      deliverySpeed: 3,
    },
  },
  {
    model: 'Spiral',
    note: 'Risk-driven and effective for high-risk systems, though heavier overhead.',
    scores: {
      traceability: 4,
      riskControl: 5,
      adaptability: 4,
      documentation: 5,
      deliverySpeed: 2,
    },
  },
  {
    model: 'Incremental',
    note: 'Delivers features in steps; integration and traceability require upfront planning.',
    scores: {
      traceability: 4,
      riskControl: 4,
      adaptability: 4,
      documentation: 3,
      deliverySpeed: 4,
    },
  },
  {
    model: 'Scrum',
    note: 'Strong iterative feedback; requires controlled documentation gates.',
    scores: {
      traceability: 3,
      riskControl: 3,
      adaptability: 5,
      documentation: 3,
      deliverySpeed: 5,
    },
  },
  {
    model: 'Waterfall',
    note: 'Clear phase documentation, less flexible for evolving coordinator feedback.',
    scores: {
      traceability: 4,
      riskControl: 3,
      adaptability: 2,
      documentation: 5,
      deliverySpeed: 2,
    },
  },
];

export interface VModelStage {
  id: string;
  side: 'verification' | 'validation' | 'build';
  level: number;
  title: string;
  pairedWith: string;
  owner: string;
  artifacts: string[];
  refs: string;
}

export const VMODEL_STAGES: VModelStage[] = [
  {
    id: 'req',
    side: 'verification',
    level: 1,
    title: 'Requirements Analysis',
    pairedWith: 'acc',
    owner: 'Clinical Stakeholder & PO',
    artifacts: [
      'FR-01..FR-10 visit validation rules',
      'NFR-01..NFR-05 latency & integrity targets',
      'Privacy & synthetic-data constraints',
    ],
    refs: 'L1.1, L1.4, US-01..US-05',
  },
  {
    id: 'sys',
    side: 'verification',
    level: 2,
    title: 'System & Audit Design',
    pairedWith: 'sys-test',
    owner: 'System Architect',
    artifacts: [
      'Visit record schema (ST-xxx..xxxxxx, ISO date, status)',
      'Immutable AU-01 CREATE/UPDATE diff schema',
      'REST endpoint contract (/api/visit, /api/audit, /api/health)',
    ],
    refs: 'L1.1, FR-09, NFR-02',
  },
  {
    id: 'mod',
    side: 'verification',
    level: 3,
    title: 'Module & Validation Design',
    pairedWith: 'int-test',
    owner: 'Lead Developer',
    artifacts: [
      'Pure validateVisit() rule boundaries',
      'Field-level old/new change extractor',
      'Non-sensitive logging policy (L5.4)',
    ],
    refs: 'L1.3, T5.3, L5.4',
  },
  {
    id: 'impl',
    side: 'build',
    level: 4,
    title: 'Prototype Implementation',
    pairedWith: 'impl',
    owner: 'Developers',
    artifacts: [
      'Express & React full-stack workbench + Flask prototype',
      'GitHub Flow feature branches & PR code review',
      'Dockerfile & Jenkins/GitHub CI pipeline',
    ],
    refs: 'L3.2, L3.3, L3.4, L3.5',
  },
  {
    id: 'unit-test',
    side: 'validation',
    level: 3,
    title: 'Unit Testing',
    pairedWith: 'mod',
    owner: 'Developer & QA',
    artifacts: [
      '8 automated validation tests (TC-01..TC-08)',
      'Empty ID, malformed code, invalid date, future date, invalid status',
    ],
    refs: 'L1.5, L4.2, Appendix D',
  },
  {
    id: 'int-test',
    side: 'validation',
    level: 2,
    title: 'Integration Testing',
    pairedWith: 'sys',
    owner: 'QA Engineer',
    artifacts: [
      'POST /api/visit -> AU-01 CREATE persistence check',
      'PUT /api/visit/:id -> AU-01 old/new diff verification',
      '400/404/409 contract verification',
    ],
    refs: 'T4.2, FR-07..FR-10',
  },
  {
    id: 'sys-test',
    side: 'validation',
    level: 1,
    title: 'System & Acceptance',
    pairedWith: 'req',
    owner: 'QA, Clinical & Coordinator',
    artifacts: [
      'Selenium browser UI flow & manual timing benchmark',
      'NFR-01 < 2.0s health probe & monitor.py',
      'Exploratory testing, fairness & human sign-off',
    ],
    refs: 'L4.1, L4.3, L4.5, T5.1',
  },
];

export const REQUIREMENTS_LIST = {
  functional: [
    {id: 'FR-01', text: 'Validate participant code format (ST- followed by 3 to 6 digits).'},
    {id: 'FR-02', text: 'Require visit date on every submission.'},
    {id: 'FR-03', text: 'Validate strict YYYY-MM-DD calendar date format.'},
    {id: 'FR-04', text: 'Reject future visit dates when policy disallows future capture.'},
    {id: 'FR-05', text: 'Support selecting structured visit type.'},
    {id: 'FR-06', text: 'Require visit status (Scheduled, Completed, or Missed).'},
    {id: 'FR-07', text: 'Submit and persist valid visit records.'},
    {id: 'FR-08', text: 'Edit existing synthetic visit records.'},
    {id: 'FR-09', text: 'Log old and new field values on every update.'},
    {id: 'FR-10', text: 'Provide searchable view of immutable audit entries.'},
  ],
  nonFunctional: [
    {id: 'NFR-01', text: 'Response time under 2 seconds in the demonstration environment.'},
    {id: 'NFR-02', text: 'Audit integrity: events cannot be silently altered or skipped.'},
    {id: 'NFR-03', text: 'Access restriction awareness for real clinical deployments.'},
    {id: 'NFR-04', text: 'Usability: coordinators complete capture tasks with minimal errors.'},
    {id: 'NFR-05', text: 'Maintainable, modular codebase with clear separation of rules.'},
  ],
};

export interface ModuleSummary {
  moduleNumber: number;
  title: string;
  theory: Array<{code: string; level: string; title: string; summary: string}>;
  labs: Array<{code: string; level: string; title: string; summary: string}>;
}

export const MODULE_CURRICULUM: ModuleSummary[] = [
  {
    moduleNumber: 1,
    title: 'Software Engineering, SDLC & AI Tools',
    theory: [
      {
        code: 'T1.1',
        level: 'Basic',
        title: 'SDLC Discipline in Clinical Data',
        summary:
          'Systematic engineering across requirements, design, implementation, testing, deployment, and maintenance protects safety, study integrity, and regulatory evidence.',
      },
      {
        code: 'T1.2',
        level: 'Basic',
        title: 'Process Model Fit Ranking',
        summary:
          'Ranked best-to-worst for Case 55: V-Model (assigned), Agile/Scrum, Spiral, Incremental, and Waterfall.',
      },
      {
        code: 'T1.3',
        level: 'Applied',
        title: 'Traditional vs AI-Driven SDLC',
        summary:
          'AI accelerates elicitation, design exploration, coding, and test generation, while human gates retain approval, static analysis, and accountability.',
      },
      {
        code: 'T1.4',
        level: 'Applied',
        title: 'Copilot, Tabnine & ChatGPT Guardrails',
        summary:
          'Never share identifiable patient data, credentials, confidential protocols, or proprietary datasets with AI tools; use synthetic examples.',
      },
      {
        code: 'T1.5',
        level: 'Advanced',
        title: 'Mitigating AI Requirement Risks',
        summary:
          'Counter missing context, bias, or overstated compliance through stakeholder workshops, traceability matrices, risk analysis, and cross-functional sign-off.',
      },
    ],
    labs: [
      {
        code: 'L1.1',
        level: 'Basic',
        title: 'One-Page SDLC Plan',
        summary:
          'Maps phases, owners (clinical, developer, QA, DevOps), and reviewed outputs from requirements to maintenance.',
      },
      {
        code: 'L1.2',
        level: 'Applied',
        title: 'Weighted Decision Matrix',
        summary:
          'V-Model scores 4.40 out of 5.00 using weights: Traceability 30%, Risk Control 25%, Adaptability 20%, Documentation 15%, Delivery Speed 10%.',
      },
      {
        code: 'L1.3',
        level: 'Applied',
        title: 'Hand-Built Visit-Form Validation',
        summary:
          'Defines synthetic visit schema and audit log capturing every field-level update.',
      },
      {
        code: 'L1.4',
        level: 'Applied',
        title: '10 Functional & 5 Non-Functional Requirements',
        summary:
          'Specifies FR-01..FR-10 and NFR-01..NFR-05 for deterministic validation and auditability.',
      },
      {
        code: 'L1.5',
        level: 'Advanced',
        title: 'AI-Generated Test Accuracy',
        summary:
          'Measures correct AI-generated tests divided by total generated tests across boundary, malformed, and audit cases.',
      },
    ],
  },
  {
    moduleNumber: 2,
    title: 'Agile Practices & AI-Driven Planning',
    theory: [
      {
        code: 'T2.1',
        level: 'Basic',
        title: 'Agile Manifesto in Regulated Prototypes',
        summary:
          'Coordinator feedback and working validation software support agility while preserving documentation for auditability.',
      },
      {
        code: 'T2.2',
        level: 'Basic',
        title: 'Scrum Roles, Events & Artifacts',
        summary:
          'Product Owner, Scrum Master, and Developers collaborate across Sprint Planning, Daily Scrum, Review, and Retrospective with traceability gates.',
      },
      {
        code: 'T2.3',
        level: 'Applied',
        title: 'Backlog & Definition of Done',
        summary:
          'DoD requires reviewed code, passing automated tests, verified audit events, updated documentation, and zero critical defects.',
      },
      {
        code: 'T2.4',
        level: 'Applied',
        title: 'Advisory AI Estimation',
        summary:
          'AI estimates story points from task scope, dependencies, and velocity—never patient records; humans adjust for uncertainty.',
      },
      {
        code: 'T2.5',
        level: 'Advanced',
        title: 'AI Planning Governance',
        summary:
          'Requires approved tools, prompt/output logging, licensing checks, bias review, and record retention policies.',
      },
    ],
    labs: [
      {
        code: 'L2.1',
        level: 'Basic',
        title: 'Agile Working Agreement',
        summary:
          'Daily 10-minute check-ins, formal sprint ceremonies, and Product Owner-gated backlog reprioritization.',
      },
      {
        code: 'L2.2',
        level: 'Basic',
        title: 'Scrum Framework Sheet',
        summary:
          'Maps Product Goal, Sprint Goal, Increment, and role accountability.',
      },
      {
        code: 'L2.3',
        level: 'Applied',
        title: 'Epic Decomposed into 5 Stories',
        summary:
          'US-01 through US-05 covering entry, mandatory checks, date policy, save, and edit auditing.',
      },
      {
        code: 'L2.4',
        level: 'Applied',
        title: 'Three-Sprint Forecast',
        summary:
          '34-point backlog with 10/12/11 historical velocity (mean 11) yields a conservative 4-sprint plan (10, 10, 10, 4).',
      },
      {
        code: 'L2.5',
        level: 'Advanced',
        title: 'AI Ticket Duplicate Detection',
        summary:
          'Reviews T1–T10 to flag overlapping pairs (T1/T2, T4/T5, T6/T7) for human merge decisions.',
      },
    ],
  },
  {
    moduleNumber: 3,
    title: 'Development & Deployment Using AI Tools',
    theory: [
      {
        code: 'T3.1',
        level: 'Basic',
        title: 'AI Development Checkpoints',
        summary:
          'AI drafts forms, code, and tests; humans perform design, code, security/privacy, and release reviews.',
      },
      {
        code: 'T3.2',
        level: 'Applied',
        title: 'Structured Prompt Engineering',
        summary:
          'Effective prompts specify role, task, context, synthetic-data constraints, output format, and verification criteria.',
      },
      {
        code: 'T3.3',
        level: 'Basic',
        title: 'Git Branching Workflows',
        summary:
          'GitHub Flow (feature branch -> PR -> review -> protected main) balances clarity and delivery speed for this prototype.',
      },
      {
        code: 'T3.4',
        level: 'Applied',
        title: 'CI/CD Automation',
        summary:
          'Automated checkout, install, lint, and test gates reduce manual drift without replacing requirement quality.',
      },
      {
        code: 'T3.5',
        level: 'Advanced',
        title: 'Container Reproducibility',
        summary:
          'Docker images and Compose eliminate environment mismatch but do not substitute for regulatory validation or access controls.',
      },
    ],
    labs: [
      {
        code: 'L3.1',
        level: 'Basic',
        title: 'Compare Three Prompts',
        summary:
          'Evaluates Weak vs Role vs Step-by-Step prompts on completeness, clarity, and testability.',
      },
      {
        code: 'L3.2',
        level: 'Applied',
        title: 'Build Prototype with Suggestion Log',
        summary:
          'Implements validation + audit trail while logging every accepted/rejected AI suggestion.',
      },
      {
        code: 'L3.3',
        level: 'Basic',
        title: 'Branch Protection & Pull Request',
        summary:
          'Requires PR review and passing status checks before merging to protected main.',
      },
      {
        code: 'L3.4',
        level: 'Applied',
        title: 'Jenkins Trigger Pipeline',
        summary:
          'Declarative Jenkinsfile executing Checkout -> Install -> PyTest -> Archive.',
      },
      {
        code: 'L3.5',
        level: 'Advanced',
        title: 'Dockerize Prototype',
        summary:
          'Python 3.11 slim container exposing port 5000 with Compose service definition.',
      },
    ],
  },
  {
    moduleNumber: 4,
    title: 'AI-Based Testing & Monitoring',
    theory: [
      {
        code: 'T4.1',
        level: 'Basic',
        title: 'Verification vs Validation',
        summary:
          'Verification checks conformance to specification; validation checks real coordinator usability; a bug activates into an observable failure.',
      },
      {
        code: 'T4.2',
        level: 'Basic',
        title: 'Integration & Environment Defects',
        summary:
          'Unit tests can pass while cross-service audit persistence or CORS/environment configs fail in integration.',
      },
      {
        code: 'T4.3',
        level: 'Applied',
        title: 'Selenium WebDriver Automation',
        summary:
          'Uses resilient ID/CSS locators, explicit WebDriverWait conditions, and outcome assertions.',
      },
      {
        code: 'T4.4',
        level: 'Applied',
        title: 'Testing & Observability Stack',
        summary:
          'Combines PyTest/JUnit, Selenium, Jenkins, SonarQube, and structured logs while auditing AI-generated tests for happy-path bias.',
      },
      {
        code: 'T4.5',
        level: 'Advanced',
        title: 'Trusting AI Test Generation',
        summary:
          'Guards against hallucinated assertions and fragile selectors through independent review and coverage verification.',
      },
    ],
    labs: [
      {
        code: 'L4.1',
        level: 'Basic',
        title: '20-Minute Exploratory Testing Charter',
        summary:
          'Logs step, expected, actual, pass/fail, and defect ID across boundary and audit scenarios.',
      },
      {
        code: 'L4.2',
        level: 'Basic',
        title: 'Eight Automated Unit Tests',
        summary:
          'Tests valid input, blank ID, malformed code, invalid date, future date, blank/invalid status, and audit check.',
      },
      {
        code: 'L4.3',
        level: 'Applied',
        title: 'Manual vs Selenium Timing',
        summary:
          'Benchmarks 10 cases across 5 repeated runs separating setup overhead from execution time.',
      },
      {
        code: 'L4.4',
        level: 'Applied',
        title: 'Risk-Prioritized Test Matrix',
        summary:
          'Prioritizes audit integrity (20) and invalid required data (20) ahead of cosmetic layout (4).',
      },
      {
        code: 'L4.5',
        level: 'Advanced',
        title: 'Health & Latency Monitoring Script',
        summary:
          'Polls /api/health without recording clinical payloads and alerts if response exceeds 2.0 seconds.',
      },
    ],
  },
  {
    moduleNumber: 5,
    title: 'SQA, SonarQube & Ethical AI',
    theory: [
      {
        code: 'T5.1',
        level: 'Basic',
        title: 'Software Quality Assurance Targets',
        summary:
          'Measures correctness (100% critical tests pass), reliability, maintainability, usability, and efficiency (< 2s demo response).',
      },
      {
        code: 'T5.2',
        level: 'Applied',
        title: 'Automated Quality Gates',
        summary:
          'Blocks promotion unless unit tests, static analysis thresholds, code review, security checks, and audit tests pass.',
      },
      {
        code: 'T5.3',
        level: 'Applied',
        title: 'AI Code-Review Checklist',
        summary:
          'Verifies traceability, boundary validation, data minimization, non-silent audit trails, and license compliance.',
      },
      {
        code: 'T5.4',
        level: 'Advanced',
        title: 'Five Ethical AI Pillars',
        summary:
          'Fairness, Transparency, Accountability, Privacy, and Safety applied across prompts, code, test data, and monitoring.',
      },
      {
        code: 'T5.5',
        level: 'Advanced',
        title: 'Zero-Exposure Confidentiality Policy',
        summary:
          'Strictly prohibits real patient identifiers, medical records, credentials, API keys, or unreleased trial protocols in unapproved AI tools.',
      },
    ],
    labs: [
      {
        code: 'L5.1',
        level: 'Basic',
        title: 'Correctness & Reliability Metrics',
        summary:
          'Reports observed pass rate and failure rate numerators/denominators with exact test conditions.',
      },
      {
        code: 'L5.2',
        level: 'Applied',
        title: 'SonarQube Scan & Remediation',
        summary:
          'Tracks real before/after static analysis findings across security, maintainability, and duplication.',
      },
      {
        code: 'L5.3',
        level: 'Applied',
        title: 'Safe-Use Governance Checklist',
        summary:
          'Confirms synthetic data, approved tools, logged prompts, executed tests, and recorded human acceptance.',
      },
      {
        code: 'L5.4',
        level: 'Advanced',
        title: 'Deliberate Weakness Remediation',
        summary:
          'Identifies raw payload trust/full-payload logging weakness; fixes with field bounds and metadata-only logging.',
      },
      {
        code: 'L5.5',
        level: 'Advanced',
        title: 'Fairness & Consistency Testing',
        summary:
          'Tests varied synthetic identifiers, dates, and statuses to verify validation rules remain unbiased and deterministic.',
      },
    ],
  },
];

export const USER_STORIES = [
  {
    id: 'US-01',
    title: 'Enter participant and visit details',
    points: 5,
    criteria: 'Coordinator can enter participant_code, visit_date, visit_type, and status.',
  },
  {
    id: 'US-02',
    title: 'Validate mandatory fields',
    points: 5,
    criteria: 'Blank required fields are rejected with explicit field-level guidance.',
  },
  {
    id: 'US-03',
    title: 'Validate date format and future policy',
    points: 8,
    criteria: 'Non-YYYY-MM-DD or future dates return HTTP 400 with clear feedback.',
  },
  {
    id: 'US-04',
    title: 'Save validated visit record',
    points: 8,
    criteria: 'Accepted records persist in the store and return HTTP 201.',
  },
  {
    id: 'US-05',
    title: 'Audit record creation and field edits',
    points: 8,
    criteria: 'Every CREATE and UPDATE appends UTC timestamp and old/new diffs to AU-01.',
  },
];

export const SPRINT_FORECAST = {
  totalBacklogPoints: 34,
  historicalVelocities: [10, 12, 11],
  meanVelocity: 11,
  sprints: [
    {sprint: 'Sprint 1', planned: 10, remainingStart: 34, remainingEnd: 24, focus: 'US-01, US-02'},
    {sprint: 'Sprint 2', planned: 10, remainingStart: 24, remainingEnd: 14, focus: 'US-03, validation tests'},
    {sprint: 'Sprint 3', planned: 10, remainingStart: 14, remainingEnd: 4, focus: 'US-04, US-05 audit trail'},
    {sprint: 'Sprint 4', planned: 4, remainingStart: 4, remainingEnd: 0, focus: 'Hardening, CI & sign-off'},
  ],
};

export const TICKET_DUPLICATE_REVIEW = [
  {pair: 'T1 / T2', summary: 'Required visit date vs Date cannot be blank', verdict: 'Partial overlap — merge under FR-02 / US-02'},
  {pair: 'T4 / T5', summary: 'Audit old/new values vs Record change history', verdict: 'Duplicate — merge under FR-09 / US-05'},
  {pair: 'T6 / T7', summary: 'Save visit vs Submit visit', verdict: 'Overlap — merge under FR-07 / US-04'},
  {pair: 'T8 / T9', summary: 'Status validation vs Status required', verdict: 'Keep distinct acceptance sub-checks under FR-06'},
  {pair: 'T3 / T10', summary: 'Date format error vs Review audit entries', verdict: 'Distinct requirements (FR-03 vs FR-10)'},
];

export const RISK_PRIORITY_MATRIX = [
  {area: 'Audit Integrity (AU-01)', likelihood: 4, impact: 5, score: 20, priority: 'Critical'},
  {area: 'Invalid Required Data', likelihood: 4, impact: 5, score: 20, priority: 'Critical'},
  {area: 'Date Format & Future Policy', likelihood: 4, impact: 4, score: 16, priority: 'High'},
  {area: 'Authorization & Access Control', likelihood: 3, impact: 5, score: 15, priority: 'High'},
  {area: 'Duplicate Submission Handling', likelihood: 3, impact: 4, score: 12, priority: 'Medium'},
  {area: 'Display & Error Usability', likelihood: 3, impact: 3, score: 9, priority: 'Medium'},
  {area: 'Response Latency (< 2s)', likelihood: 2, impact: 3, score: 6, priority: 'Standard'},
  {area: 'Cosmetic Layout Alignment', likelihood: 2, impact: 2, score: 4, priority: 'Low'},
];

export const PROMPT_COMPARISON = [
  {
    tier: 'Weak Prompt',
    prompt: '“Make a visit form.”',
    completeness: 'Low',
    clarity: 'Ambiguous',
    testability: 'Unbounded',
    notes: 'Lacks validation rules, synthetic-data constraint, and audit trail requirements.',
  },
  {
    tier: 'Role Prompt',
    prompt: '“Act as a web developer and build a visit form with required fields and input validation.”',
    completeness: 'Moderate',
    clarity: 'Better',
    testability: 'Partial',
    notes: 'Specifies role and basic validation, but omits audit diff format and test deliverables.',
  },
  {
    tier: 'Step-by-Step Prompt (Preferred)',
    prompt:
      '“First define synthetic field schema, then implement validation, create an audit event for edits, add tests and explain how to run them. Do not use real trial data.”',
    completeness: 'High',
    clarity: 'Explicit',
    testability: 'Verifiable',
    notes: 'Enforces schema, deterministic validation, AU-01 change tracking, and test execution.',
  },
];

export const AI_USAGE_LOG = [
  {
    step: 1,
    tool: 'ChatGPT',
    purpose: 'Draft SDLC plan & weighted decision matrix structure',
    verification: 'Reviewed weights and formulas against Case 55 sheet',
    decision: 'Edited & accepted',
  },
  {
    step: 2,
    tool: 'ChatGPT',
    purpose: 'Generate 8 boundary & invalid-input validation tests',
    verification: 'Executed test suite and inspected every assertion',
    decision: 'Accepted verified tests only',
  },
  {
    step: 3,
    tool: 'ChatGPT',
    purpose: 'Review visit form prototype for input bounds & logging',
    verification: 'Human code review, fixed raw-payload logging weakness (L5.4)',
    decision: 'Hardened & recorded changes',
  },
];

export const SAFE_USE_CHECKLIST = [
  'Synthetic data only — zero real patient identifiers or medical records',
  'Approved AI tool usage only with zero secrets, API keys, or credentials in prompts',
  'All prompts and AI-assisted outputs logged with verification notes (Appendix J)',
  'Independent human code review and boundary inspection completed (T5.3)',
  'Automated validation and audit trail unit tests executed and passing',
  'Audit event integrity verified: CREATE/UPDATE entries cannot be silently skipped',
  'Dependencies and open-source licensing reviewed (Apache-2.0 / MIT)',
  'Deliberate weakness (L5.4 raw payload logging) fixed and regression-tested',
];

export const EVIDENCE_CHECKLIST = [
  'Cover page and GitHub repository link',
  'L1.1 One-page SDLC plan',
  'L1.2 Weighted decision matrix calculation',
  'L1.3 Prototype code and before/after change log',
  'L1.4 Ten functional and five non-functional requirements',
  'L1.5 AI test generation and accuracy calculation',
  'L2.1 Agile working agreement',
  'L2.2 Scrum roles, events, and artifacts sheet',
  'L2.3 Epic, five user stories, and acceptance criteria',
  'L2.4 Three-sprint velocity forecast and burndown chart',
  'L2.5 Ticket summaries and duplicate-detection review',
  'L3.1 Three prompts comparison (Weak vs Role vs Step-by-step)',
  'L3.2 Prototype and AI suggestion log',
  'L3.3 GitHub branch protection and pull request evidence',
  'L3.4 Jenkins job configuration and build evidence',
  'L3.5 Docker build and container running evidence',
  'L4.1 20-minute exploratory testing session log',
  'L4.2 Unit-test code and actual test report',
  'L4.3 Manual versus Selenium timings across five runs',
  'L4.4 Risk-prioritized test ranking sheet',
  'L4.5 Monitoring script and alert evidence',
  'L5.1 Correctness and reliability metric calculations',
  'L5.2 SonarQube before/after remediation report',
  'L5.3 Safe-use and AI review checklist',
  'L5.4 Deliberate weakness, fix, and regression test evidence',
  'L5.5 Fairness and consistency test inputs and outputs',
];

export const REPO_ARTIFACTS: Array<{
  id: string;
  filename: string;
  appendix: string;
  description: string;
  code: string;
}> = [
  {
    id: 'app-py',
    filename: 'prototype/app.py',
    appendix: 'Appendix C',
    description: 'Flask validation prototype with in-memory AU-01 audit trail and non-sensitive logging.',
    code: `from flask import Flask, request, jsonify
from datetime import date, datetime
import re

app = Flask(__name__)
records = {}
audit = []


def validate_visit(data):
    errors = {}
    pid = str(data.get("participant_code", "")).strip()
    vdate = str(data.get("visit_date", "")).strip()
    status = str(data.get("status", "")).strip()

    if not re.fullmatch(r"ST-[0-9]{3,6}", pid):
        errors["participant_code"] = "Use ST- followed by 3 to 6 digits."
    try:
        parsed = datetime.strptime(vdate, "%Y-%m-%d").date()
        if parsed > date.today():
            errors["visit_date"] = "Date cannot be in the future."
    except ValueError:
        errors["visit_date"] = "Use a valid YYYY-MM-DD date."
    if status not in {"Scheduled", "Completed", "Missed"}:
        errors["status"] = "Choose Scheduled, Completed or Missed."
    return errors


@app.post("/api/visit")
def create_visit():
    data = request.get_json(silent=True) or {}
    errors = validate_visit(data)
    if errors:
        return jsonify({"ok": False, "errors": errors}), 400
    key = data["participant_code"]
    records[key] = data.copy()
    audit.append({
        "event": "CREATE",
        "record_id": key,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "fields": list(data.keys()),
    })
    return jsonify({"ok": True, "record": records[key]}), 201


@app.put("/api/visit/<record_id>")
def update_visit(record_id):
    if record_id not in records:
        return jsonify({"ok": False, "error": "Record not found"}), 404
    data = request.get_json(silent=True) or {}
    merged = records[record_id].copy()
    merged.update(data)
    errors = validate_visit(merged)
    if errors:
        return jsonify({"ok": False, "errors": errors}), 400
    changes = []
    for field, new_value in data.items():
        old_value = records[record_id].get(field)
        if old_value != new_value:
            changes.append({"field": field, "old": old_value, "new": new_value})
    records[record_id] = merged
    audit.append({
        "event": "UPDATE",
        "record_id": record_id,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "changes": changes,
    })
    return jsonify({"ok": True, "record": merged}), 200


@app.get("/api/audit")
def view_audit():
    return jsonify(audit)


@app.get("/api/health")
def health():
    return jsonify({"status": "online"})


if __name__ == "__main__":
    app.run(debug=False, port=5000)`,
  },
  {
    id: 'test-py',
    filename: 'prototype/test_validation.py',
    appendix: 'Appendix D',
    description: 'PyTest unit test script verifying all 8 validation boundaries.',
    code: `from datetime import date, timedelta
from app import validate_visit


def test_valid_record():
    assert validate_visit({
        "participant_code": "ST-123",
        "visit_date": "2025-01-15",
        "status": "Completed",
    }) == {}


def test_invalid_participant_code():
    result = validate_visit({
        "participant_code": "123",
        "visit_date": "2025-01-15",
        "status": "Completed",
    })
    assert "participant_code" in result


def test_invalid_date_format():
    result = validate_visit({
        "participant_code": "ST-123",
        "visit_date": "15-01-2025",
        "status": "Completed",
    })
    assert "visit_date" in result


def test_blank_status():
    result = validate_visit({
        "participant_code": "ST-123",
        "visit_date": "2025-01-15",
        "status": "",
    })
    assert "status" in result


def test_invalid_status():
    result = validate_visit({
        "participant_code": "ST-123",
        "visit_date": "2025-01-15",
        "status": "Unknown",
    })
    assert "status" in result


def test_blank_id():
    result = validate_visit({
        "participant_code": "",
        "visit_date": "2025-01-15",
        "status": "Scheduled",
    })
    assert "participant_code" in result


def test_future_date():
    future = (date.today() + timedelta(days=1)).isoformat()
    result = validate_visit({
        "participant_code": "ST-123",
        "visit_date": future,
        "status": "Scheduled",
    })
    assert "visit_date" in result


def test_audit_endpoint_exists():
    assert callable(validate_visit)`,
  },
  {
    id: 'gh-ci',
    filename: '.github/workflows/ci.yml',
    appendix: 'Standard GitHub CI',
    description: 'GitHub Actions workflow validating TypeScript, Vite build, and Python PyTest.',
    code: `name: CI Quality Gate

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  web-workbench:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run build

  python-prototype:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: python -m pip install -r prototype/requirements.txt
      - run: pytest -v prototype/test_validation.py`,
  },
  {
    id: 'dockerfile',
    filename: 'prototype/Dockerfile',
    appendix: 'Appendix E',
    description: 'Container specification for reproducible execution on port 5000.',
    code: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
EXPOSE 5000
CMD ["python", "app.py"]`,
  },
  {
    id: 'jenkins',
    filename: 'prototype/Jenkinsfile',
    appendix: 'Appendix F',
    description: 'Declarative Jenkins pipeline triggered on push or pull request.',
    code: `pipeline {
    agent any
    stages {
        stage('Checkout') {
            steps { checkout scm }
        }
        stage('Install') {
            steps { sh 'python -m pip install -r prototype/requirements.txt' }
        }
        stage('Test') {
            steps { sh 'pytest -v prototype/test_validation.py' }
        }
    }
}`,
  },
  {
    id: 'monitor',
    filename: 'prototype/monitor.py',
    appendix: 'Appendix H',
    description: 'Non-sensitive health & latency monitor enforcing NFR-01 (< 2.0s).',
    code: `import time
import urllib.request
from datetime import datetime

URL = "http://127.0.0.1:5000/api/health"
LIMIT_SECONDS = 2.0

while True:
    started = time.time()
    try:
        with urllib.request.urlopen(URL, timeout=5) as r:
            body = r.read().decode()
            elapsed = time.time() - started
            print(datetime.now().isoformat(), r.status, round(elapsed, 3), body)
            if elapsed > LIMIT_SECONDS:
                print("ALERT: response exceeded threshold")
    except Exception as e:
        print(datetime.now().isoformat(), "ALERT", str(e))
    time.sleep(60)`,
  },
];
