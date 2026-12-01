# GhostAudit

GhostAudit is a fraud pattern and compliance review workspace built for Bengaluru AI Sprint 2026. Finance teams can import transactions, scan for suspicious activity, investigate flagged cases, and export their findings. Risk scores and AI suggestions help reviewers decide what to investigate. Reviewers record the final decision.

## Features

| Workspace | What you can do |
| --- | --- |
| **Triage Dashboard** | Scan the ledger for split invoices, round-tripping, and suspicious vendors. Filter and sort flagged cases, submit review decisions in bulk, and export the case list as CSV. |
| **Case Investigation** | Follow a transaction timeline and relationship graph. Use AI Risk Replay, plain-language summaries, and AI Prosecutor to compare evidence with plausible explanations. Assign cases, review their history, attach evidence, and record decisions. Generate a remediation playbook or draft a vendor message for review. |
| **Transactions & Data Entry** | Search and filter the ledger, inspect individual transactions, export CSV, enter transactions manually, or preview and import CSV and Excel files. |
| **Vendors & Risk** | Browse the vendor registry and review risk indicators based on GSTIN, address, and bank account patterns. The demo GSTIN check uses local rules. |
| **Collusion Network** | Explore links between vendors and inspect the relationships flagged for review. |
| **Analytics Lab** | Explore Benford's Law, duplicate invoices, payments near approval thresholds, vendor risk scores, and agreement between AI suggestions and reviewer decisions. Review payment delays, compliance trends, risk forecasts, peer benchmarks, and potential shadow procurement. |
| **Ask Ledger** | Ask questions about ledger data and add internal policy text to the searchable knowledge base. |
| **Intel Lab** | Explore reverse audit, behavioral monitoring, a financial digital twin, a multi-regulator dashboard, possible hidden employment relationships, the MSME formalization coach, and the Investigator Clone Queue. Run what-if scenarios and review sample ads, checkout flows, collateral, customs classifications, communications, and contracts. |
| **Compliance Checker** | Complete a self-assessment for MSME formalization and data privacy readiness to identify areas for further review. |
| **Audit Report** | Generate and revisit reports with an executive summary, findings, and recommended actions. Export a report as PDF. |

The backend also supports optional scheduled scans, a notifications API, role-based access, and an audit log with integrity verification.

## Run locally

Install Node.js 22.12 or newer with npm, plus Python. From the repository root, install dependencies for all three services:

```sh
npm --prefix backend ci
npm --prefix frontend ci
python -m pip install -r ai-service/requirements.txt requests
```

Create `backend/.env` with a private JWT signing secret:

```dotenv
JWT_SECRET=replace_with_a_long_random_value
```

For a demo without an API key, create `ai-service/.env` with:

```dotenv
USE_MOCK=true
```

On Windows, double-click `start-all.bat` after setup. You can also start the services in three terminals, each opened at the repository root:

| Service | Command | Local address |
| --- | --- | --- |
| Express API | `npm --prefix backend start` | http://localhost:3001 |
| FastAPI service | `python -m uvicorn main:app --app-dir ai-service --reload --port 8000` | http://localhost:8000 |
| Vite frontend | `npm --prefix frontend run dev` | http://localhost:5173 |

Open [GhostAudit](http://localhost:5173/) and choose **Open your workspace**. The backend creates a SQLite database and loads sample transactions on first run. The seeded local demo accounts are `admin@ghostaudit.ai` and `reviewer@ghostaudit.ai`, both with the password `ghostaudit123`. Start with **Dashboard → Run Detection Scan**, then open a flagged case or generate an audit report.

If Vite uses another port, set `FRONTEND_URL` in `backend/.env` to the exact frontend origin and restart the backend. To enable periodic scans, set `SCAN_INTERVAL_HOURS` to a positive number.

### Use live AI

Set these values in `ai-service/.env` and restart the AI service:

```dotenv
USE_MOCK=false
GEMINI_API_KEY=your_key_here
GEMMA_MODEL=gemma-4-31b-it
```

Get a key from [Google AI Studio](https://aistudio.google.com/app/apikey). Live AI requests send relevant case, ledger, or policy text to Google's API. Mock mode uses canned responses for demos with sample data. Keep local `.env` files and API keys out of Git.

## Project structure

| Path | What it contains |
| --- | --- |
| [frontend/](frontend/) | React and Vite landing page and audit workspace |
| [backend/](backend/) | Node.js and Express API for scans, investigations, analytics, and reports |
| [ai-service/](ai-service/) | Python and FastAPI service for Gemma requests and demo responses |
| [database/](database/) | SQLite schema and sample data |
| [start-all.bat](start-all.bat) | Windows launcher for all three services |

The Express API is under `/api/v1`. Both services expose `/health`, and FastAPI exposes interactive API docs at [localhost:8000/docs](http://localhost:8000/docs).
