Coding Sample Questions Generator (Node + React + AWS-ready)

Features
- Language dropdown (JavaScript, Python, Java, TypeScript)
- Generates a coding question with multiple solutions for the same problem
- Each solution shows time and space complexity
- Refresh button for more samples
- History preserved on the client (localStorage) and optionally on the server (DynamoDB)

Stack
- Node.js 20 + Express + TypeScript (API)
- Next.js 14 + React 18 + TypeScript (web)
- Optional AWS: DynamoDB persistence if DDB_TABLE and AWS credentials are provided

Quick start (local)
1) Install pnpm: `npm i -g pnpm`
2) Copy `.env.example` to `.env` in repo root and fill as needed
3) Install deps: `pnpm i`
4) Run dev: `pnpm dev`
5) Open http://localhost:3000

Optional AWS
- To persist history server-side, create a DynamoDB table (partition key: userId, sort key: createdAt ISO string)
- Set env: DDB_TABLE, AWS_REGION, and ensure credentials are configured

API
- GET /health
- GET /languages
- POST /generate { language: "javascript" | "python" | "java" | "typescript" }
- GET /history?userId=demo
- POST /history { userId, item }

Security
- Zod validates input
- Helmet, CORS
- Do not expose server secrets to the client

# Coding-Sample-Questions-Generator
