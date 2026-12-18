# Exercise 05 - Test Results

Local tests were run on 18-12-2026 against a local MongoDB database, with the server on Express and the client on the Vite dev server.

- API tests (8.1): all 30 passed. The Postman collection `MERN-FSD Loan Request Workflow.postman_collection.json` was also run with Newman: 68 requests, 124 assertions, 0 failed.
- Browser tests (8.2): tests 1 to 25 passed in Chrome, with separate sessions for USER A, USER B and the ADMIN.
- Production tests (26 to 28): all passed on Vercel, see the section at the end.

`/requests` means `/api/requests` and `/auth` means `/api/auth`.

## 8.1 API tests

| # | Test | Status | Result |
|---|------|--------|--------|
| 1 | Health check | 200 | Server is running |
| 2 | Register A and B, create the ADMIN with the script, log in | 201, 200 | User registered successfully, Admin created successfully, Login successful |
| 3 | Create as A with status APPROVED and a user in the body | 201 | Draft created successfully, status DRAFT, user = A |
| 4 | Create as ADMIN | 403 | Access denied: USER role required |
| 5 | loanType CAR, amount 5000 and 20000000, tenure 5, 361 and 12.5, short purpose, missing field | 400 | Validation failed (each case) |
| 6 | My requests as A | 200 | Requests fetched successfully, includes the DRAFT |
| 7 | All requests as ADMIN | 200 | The DRAFT is not included |
| 8 | Get A's DRAFT as ADMIN | 404 | Request not found |
| 9 | Get A's DRAFT as B | 403 | Access denied: you can only access your own requests |
| 10 | Edit the DRAFT as A | 200 | Draft updated successfully |
| 11 | Edit with status or user in the body; empty body | 400 | Only loanType, amount, tenureMonths and purpose can be edited; No fields provided to update |
| 12 | Edit and submit the DRAFT as B | 403 | Access denied: only the owner can edit, submit, cancel or discard this request |
| 13 | Submit the DRAFT as A | 200 | Request submitted successfully, status PENDING, submittedAt set |
| 14 | Submit again | 409 | Only DRAFT requests can be submitted |
| 15 | Edit the PENDING request as A | 409 | Only DRAFT requests can be edited |
| 16 | Discard the PENDING request as A | 409 | Only DRAFT requests can be discarded |
| 17 | All requests as ADMIN | 200 | PENDING request listed, user populated, no password |
| 18 | Edit the PENDING request as ADMIN | 403 | Access denied: only the owner can edit, submit, cancel or discard this request |
| 19 | Decide as a USER | 403 | Access denied: ADMIN role required |
| 20 | Status PENDING; REJECTED with no remarks | 400 | Status must be APPROVED or REJECTED; Remarks are required when rejecting a request |
| 21 | Approve with remarks as ADMIN | 200 | Request approved successfully, reviewedBy = ADMIN, reviewedAt set |
| 22 | Approve again; cancel the APPROVED request as A | 409 | Only PENDING requests can be approved or rejected; Only PENDING requests can be cancelled |
| 23 | Create, submit, reject with remarks | 200 | Request rejected successfully, status REJECTED |
| 24 | Create, submit, cancel as A | 200 | Request cancelled successfully, status CANCELLED |
| 25 | All requests as ADMIN; approve the CANCELLED one | 200, 409 | CANCELLED is listed; Only PENDING requests can be approved or rejected |
| 26 | Create a draft and discard it as A | 200 | Draft discarded successfully |
| 27 | Get the discarded draft; My requests | 404, 200 | Request not found; not in the list |
| 28 | Discard a draft as B | 403 | Access denied: only the owner can edit, submit, cancel or discard this request |
| 29 | Malformed id (123); valid id not in the database | 400, 404 | Invalid request id; Request not found |
| 30 | DELETE on an APPROVED request; unknown route | 409, 404 | Only DRAFT requests can be discarded; Route not found |

## 8.2 Browser tests (local)

| # | Test | Result |
|---|------|--------|
| 1 | USER A opens Requests | "No requests yet." and a New request button |
| 2 | Submit the new request form empty and with invalid values | Field errors, no request sent |
| 3 | Save a valid draft | POST 201, detail page with DRAFT badge and Edit, Submit, Discard |
| 4 | Refresh the detail page | Data fetched again from the server |
| 5 | Use the filter | Draft shows under All and DRAFT, not under PENDING |
| 6 | Edit the amount, then an invalid tenure | 200 and the new value after re-fetch; invalid tenure shows an error, no request |
| 7 | Submit, answer No, then Yes | No: nothing sent. Yes: 200, PENDING, only Cancel left |
| 8 | Create and discard a second draft | 200, back at /requests with "Draft discarded.", draft gone |
| 9 | ADMIN opens Requests | A's PENDING request with name and email, no drafts, no New request button |
| 10 | ADMIN opens /requests/new | Not allowed page |
| 11 | ADMIN opens the PENDING request | Remarks box, Approve and Reject |
| 12 | Reject with empty remarks | Error shown, no request sent |
| 13 | Reject with remarks and confirm | 200, REJECTED with reviewer, time and remarks, no buttons |
| 14 | A refreshes | REJECTED with the remarks, no buttons |
| 15 | Stale test 1 (A cancels, ADMIN approves) | 409 "Only PENDING requests can be approved or rejected", re-fetch shows CANCELLED, no buttons |
| 16 | Stale test 2 (ADMIN approves, A cancels) | 409 "Only PENDING requests can be cancelled", re-fetch shows APPROVED, no buttons |
| 17 | ADMIN checks the CANCELLED request | Listed with a CANCELLED badge, read-only |
| 18 | ADMIN status filter | Filters correctly, no DRAFT option |
| 19 | USER B opens A's request | "Access denied: you can only access your own requests" |
| 20 | ADMIN opens a DRAFT URL | "Request not found" with a link to /requests |
| 21 | Open /requests/123 | "Invalid request id" |
| 22 | Delete the cookie, then click Submit | Back at /login with "Session expired. Please log in again." |
| 23 | Offline, then Submit | "Cannot reach the server. Please try again.", no crash |
| 24 | Double-click the confirm button | Only one request sent |
| 25 | Log out, then press Back | No protected page shown |

## Database checks

- A discarded draft stays in the database with `isDeleted: true` and `deletedAt` set.
- A decided request has `reviewedBy` (the ADMIN's id), `reviewedAt` and `remarks`.
- A cancelled request has status CANCELLED and no `reviewedBy`.
- There is exactly one ADMIN, and passwords are bcrypt hashes.

## Production tests (Vercel)

Run on 18-12-2026 on https://mern-fsd-loan-workflow.vercel.app (backend on Render at https://mern-fsd-loan-workflow.onrender.com, database on MongoDB Atlas), in Chrome with one session for a new USER and one for the ADMIN.

| # | Test | Result |
|---|------|--------|
| 26 | Repeat tests 1, 3, 7, 9, 13 and 15 on the live site | All passed. Empty list, draft saved (POST 201), submit with No and Yes, ADMIN list without drafts, reject with remarks (REJECTED, Bank Admin, remarks shown), stale approve gives 409 "Only PENDING requests can be approved or rejected" and shows CANCELLED |
| 27 | Check the Network tab and the cookie | Every API call goes to the Vercel domain (`/api/...`), never to Render directly. The `token` cookie belongs to the Vercel domain and is HttpOnly, Secure and SameSite Strict |
| 28 | Refresh `/requests` and `/requests/:id` | Both pages load again (no Vercel 404) and show the data fetched from the server |

Also checked: discarding a draft on the live site shows "Draft discarded." and removes it from the list, and there were no errors in the browser console.
