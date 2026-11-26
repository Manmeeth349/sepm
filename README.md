# Case 55 — Clinical Trial Data Capture

> **Educational Prototype (Synthetic Data Only)** — Visit-form validation workbench with an immutable `AU-01` audit trail, developed under the V-Model lifecycle and Scrum governance.

## Project Baseline

| Attribute | Value |
| --- | --- |
| **Student Name** | Manmeeth Sethi |
| **USN** | `ENG24CS0123` |
| **Class / Section** | `5B CSE` |
| **Case Study** | `55 — Clinical Trial Data Capture` |
| **Process Model** | `V-Model` |
| **Agile Method** | `Scrum` |
| **AI Tool** | `ChatGPT` |
| **Prototype Scope** | Visit form validation with audit trail |

## Core Case IDs

- `FR-01`: Visit data must be validated before acceptance.
- `US-01`: As a study coordinator, I want to record a visit accurately.
- `TC-01`: Test case for validating visit-form input.
- `AU-01`: Audit entry capturing a change event.

## Repository Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, build, Python tests)
├── prototype/                 # Appendix C–H Python/Flask/Docker/Jenkins artifacts
│   ├── app.py                 # Flask visit validation & audit trail service
│   ├── test_validation.py     # PyTest suite (8 validation boundary tests)
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── Jenkinsfile
│   ├── selenium_test.py
│   └── monitor.py
├── src/
│   ├── components/            # React UI (Workbench, V-Model, Scrum/QA, DevOps)
│   ├── data/case55Data.ts     # Structured Case 55 curriculum & matrices
│   └── lib/visitValidation.ts # Shared TypeScript validator & test runner
├── server.ts                  # Express REST API + Vite SSR/dev integration
├── package.json
├── CONTRIBUTING.md
└── LICENSE
```

## Running the Full-Stack Web Workbench

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Start

```bash
npm run lint
npm run build
npm start
```

## Running the Python Flask Prototype (Appendix C–E)

```bash
cd prototype
python -m pip install -r requirements.txt
python app.py
```

Run the 8 validation unit tests:

```bash
pytest -v prototype/test_validation.py
```

Run via Docker:

```bash
cd prototype
docker build -t case55-visit-demo .
docker run -p 5000:5000 case55-visit-demo
```

## REST API Specification

- `GET /api/health` — Returns service health and non-sensitive counters.
- `GET /api/visits` — Lists synthetic visit records.
- `POST /api/visit` — Validates (`ST-\d{3,6}`, `YYYY-MM-DD` non-future date, `Scheduled|Completed|Missed`) and records a `CREATE` audit event.
- `PUT /api/visit/:recordId` — Validates merged updates and appends field-level `old -> new` diffs to `AU-01`.
- `GET /api/audit` — Returns the immutable audit trail.

## Safety & Scope Notice

This project is strictly an educational prototype operating on **synthetic data only**. Real clinical systems require formal validation, security controls, role-based access, regulatory assessment, backup, and institutional approval.
