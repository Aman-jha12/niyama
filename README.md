# 🚀 Niyama

**Niyama** is a backend-first **Rule + Approval Workflow Engine**.

It helps apps avoid hard-coded business rules by allowing them to define rules dynamically like:

> **WHEN** something happens  
> **IF** some conditions match  
> **THEN** perform an action (auto approve / require approval)

✅ No redeploy required when rules change.

---

## 🧠 Problem Statement (Simple)

Normally, backend rules are written in code like this:

```ts
if (payload.days > 3) {
  requireApproval();
}
Now when rule changes, developer must:

change code

redeploy backend

risk breaking things

✅ Niyama solves this:
Rules are stored in DB and can be changed anytime:

If days > 3 ⇒ approval required

If days <= 3 ⇒ auto approve

✅ Key Features
Rule Engine
Rules stored in DB

Conditions with operators: >, <, =

Event-based rule matching (request.created)

Workflow Engine (Approval System)
Auto approval if no rule matches

Approval required when rule matches

Approver can approve/reject

Async Processing (BullMQ + Redis)
Audit logs are written asynchronously

API response remains fast

Worker processes jobs in background

🏗️ Architecture Diagram
                ┌──────────────────────────────┐
                │          Client              │
                │ (Postman / Frontend / UI)    │
                └───────────────┬──────────────┘
                                │ HTTP
                                ▼
                ┌──────────────────────────────┐
                │        API Gateway           │
                │   (Express + TypeScript)     │
                │                              │
                │ - /users                      │
                │ - /rules                      │
                │ - /requests                   │
                │ - /approvals                  │
                └───────────────┬──────────────┘
                                │ Prisma
                                ▼
                ┌──────────────────────────────┐
                │         PostgreSQL           │
                │ Users, Rules, Requests,      │
                │ Approvals, AuditLogs         │
                └──────────────────────────────┘

                                │
                                │ BullMQ Job (Audit)
                                ▼

                ┌──────────────────────────────┐
                │          Redis               │
                │      (BullMQ Queue)          │
                └───────────────┬──────────────┘
                                │
                                ▼
                ┌──────────────────────────────┐
                │        Audit Worker          │
                │       (BullMQ Worker)        │
                │ Writes AuditLog to DB        │
                └──────────────────────────────┘
📂 Repo Structure (Turborepo)
niyama/
├── apps/
│   ├── api-gateway/         # main HTTP server
│   └── audit-worker/        # background worker consuming BullMQ jobs
│
├── packages/
│   ├── db/                  # Prisma client + schema
│   └── queue/               # BullMQ queue setup
│
├── docker-compose.yml
└── README.md
🧩 Database Entities (High Level)
User: people who submit requests / approve requests

Rule: stores rule event and logic

Condition: rule conditions (field, operator, value)

Action: rule actions (require approval, auto approve)

Request: user submitted request

Approval: approval flow for request

AuditLog: event log written asynchronously via BullMQ

🔥 Main Flow (How Niyama Works)
✅ Create Rule
Admin creates rule:

event: request.created

condition: days > 3

action: REQUIRE_APPROVAL

✅ Create Request
User creates request with payload { days: 5 }

Niyama:

stores request

evaluates rule

creates approval if rule matched

else auto-approves

✅ Approve Request
Approver approves/rejects request.

⚙️ Installation & Setup
✅ Prerequisites
Node.js 18+ / 20+

pnpm

Docker

1) Install dependencies
pnpm install
2) Start Postgres +DB & Redis
docker compose up -d
3) Run migrations
pnpm --filter @repo/db prisma migrate dev
4) Start Audit Worker
pnpm dev --filter audit-worker
5) Start API Gateway
pnpm dev --filter api-gateway
✅ API Endpoints
Base URL:

http://localhost:3000/api
🟦 Health Check
GET /health
http://localhost:3000/health
👤 Users
✅ Create User
POST /users

Body:

{
  "name": "Aman",
  "role": "student"
}
✅ Get All Users
GET /users

📜 Rules
✅ Create Rule
POST /rules

Body:

{
  "event": "request.created",
  "conditions": [
    { "field": "days", "op": ">", "value": "3" }
  ],
  "actions": [
    { "type": "REQUIRE_APPROVAL", "value": "senior" }
  ]
}
✅ Get All Rules
GET /rules

📨 Requests
✅ Create Request
POST /requests

Body:

{
  "type": "leave_request",
  "userId": "<USER_ID>",
  "payload": {
    "days": 5,
    "reason": "personal"
  }
}
✅ Get Request By ID
GET /requests/:id

✅ Approvals
✅ Approve / Reject Request
POST /approvals/:requestId

Body:

{
  "approverId": "<APPROVER_ID>",
  "decision": "APPROVED"
}
⚡ Audit Logging (BullMQ)
Audit logs are pushed asynchronously:

API adds job to Redis queue

audit-worker consumes job

saves in AuditLog table

Example worker log:

✅ Audit saved: REQUEST_CREATED (uuid)
🏁 Project Status
✅ MVP Completed:

Users

Rules

Request evaluation

Approval flow

BullMQ audit logs

📌 Future Improvements (Optional)
Zod validation

Auth + RBAC

gRPC internal communication

Next.js dashboard

Dockerize all services in prod mode

Deploy on AWS EC2

👨‍💻 Author
Built by Aman
Project: Niyama