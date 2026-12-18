# 05 - Loan Request Workflow (Full Stack)

A USER saves a loan request as a draft, edits it, then submits it. The ADMIN approves or rejects it. The owner can cancel a pending request or discard a draft (soft delete).

- `server/` - Express + Mongoose API (deployed on Render)
- `client/` - React + Vite app (deployed on Vercel)
- `MERN-FSD Loan Request Workflow.postman_collection.json` - the 30 API tests
- `TEST_RESULTS.md` - test results

## Request cycle

```
NEW --create--> DRAFT --submit--> PENDING --approve--> APPROVED
                  |                  |------reject---> REJECTED
                  |                  '------cancel---> CANCELLED
                  '--discard--> hidden (isDeleted: true)
```

Edit, submit and discard work only on a DRAFT. Cancel, approve and reject work only on a PENDING request. Anything else returns 409.

## Run locally

Server:

```
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=<your Atlas connection string with /mern_fsd_request_workflow before the ?>
NODE_ENV=development
JWT_SECRET=<long random text>
JWT_EXPIRES_IN=1d
ADMIN_NAME=Bank Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<admin password>
ADMIN_AGE=30
```

```
node scripts/createAdmin.js
npm start
```

After the admin is created, remove `ADMIN_PASSWORD` from `.env`.

Client (in a second terminal):

```
cd client
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server sends `/api` calls to http://localhost:5000.

## API

| Operation | Method and route | Access |
|-----------|------------------|--------|
| Health check | GET /health | Public |
| Register, login, logout, me | /api/auth/... | As in Exercise 2 |
| Create a draft | POST /api/requests | USER |
| My requests | GET /api/requests/my | USER |
| All requests (no drafts) | GET /api/requests | ADMIN |
| One request | GET /api/requests/:id | Owner or ADMIN |
| Edit details | PATCH /api/requests/:id | Owner, DRAFT only |
| Submit | PATCH /api/requests/:id/submit | Owner, DRAFT only |
| Discard (soft delete) | DELETE /api/requests/:id | Owner, DRAFT only |
| Cancel | PATCH /api/requests/:id/cancel | Owner, PENDING only |
| Approve or reject | PATCH /api/requests/:id/status | ADMIN, PENDING only |

## Deployment

- Render: Root Directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`, build `npm install`, start `npm start`, environment variables `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`.
- Vercel: Root Directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`, preset Vite, no environment variables. `client/vercel.json` forwards `/api` to the Render service.
