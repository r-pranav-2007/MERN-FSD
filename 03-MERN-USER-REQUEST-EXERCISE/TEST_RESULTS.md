# Exercise 03 - Test Results

Tested on 15-12-2026 with Newman, using `MERN-FSD Bank Requests.postman_collection.json`.

- 62 requests, 157 checks, 0 failed
- Full report: `test-report.html` (download it and open it in a browser)

`/auth`, `/requests` and `/users` mean `/api/auth`, `/api/requests` and `/api/users`.

| # | Test | Request | Status | Message / Result |
|---|------|---------|--------|------------------|
| 1 | Health check | GET /health | 200 | Server is running |
| 2 | Log in as ADMIN | POST /auth/login | 200 | Login successful, role ADMIN |
| 3 | Register and log in USER A and USER B | /auth/register, /auth/login | 201, 200 | User registered successfully, Login successful |
| 4 | Create request, valid | POST /requests | 201 | Request created successfully, status PENDING, user = A's id |
| 5 | Create with user, status, reviewedBy in body | POST /requests | 201 | Those keys are ignored |
| 6 | Create without login | POST /requests | 401 | Not authorized, please login |
| 7 | Create as ADMIN | POST /requests | 403 | Access denied: USER role required |
| 8 | Invalid values (7 cases) | POST /requests | 400 | Validation failed (each) |
| 9 | Missing a required field | POST /requests | 400 | Validation failed |
| 10 | My requests (USER A) | GET /requests/my | 200 | Requests fetched successfully, only A's |
| 11 | My requests as ADMIN | GET /requests/my | 403 | Access denied: USER role required |
| 12 | All requests as USER | GET /requests | 403 | Access denied: ADMIN role required |
| 13 | All requests as ADMIN | GET /requests | 200 | Requests fetched successfully, user populated, no password |
| 14 | Get one as owner | GET /requests/:id | 200 | Request fetched successfully, reviewedBy empty |
| 15 | Get one as USER B | GET /requests/:id | 403 | Access denied: you can only access your own requests |
| 16 | Get one as ADMIN | GET /requests/:id | 200 | Request fetched successfully |
| 17 | Malformed id | GET /requests/123 | 400 | Invalid request id |
| 18 | Valid id not in the database | GET /requests/:id | 404 | Request not found |
| 19 | Edit amount (owner, PENDING) | PATCH /requests/:id | 200 | Request updated successfully |
| 20 | Edit with status or user in body | PATCH /requests/:id | 400 | Only loanType, amount, tenureMonths and purpose can be edited |
| 21 | Edit with an empty body | PATCH /requests/:id | 400 | No fields provided to update |
| 22 | Edit with an invalid amount | PATCH /requests/:id | 400 | Validation failed |
| 23 | Edit as USER B | PATCH /requests/:id | 403 | Access denied: only the owner can edit or cancel this request |
| 24 | Edit as ADMIN | PATCH /requests/:id | 403 | Access denied: only the owner can edit or cancel this request |
| 25 | Cancel (owner, PENDING) | PATCH /requests/:id/cancel | 200 | Request cancelled successfully |
| 26 | Edit or cancel the cancelled request | PATCH /requests/:id, /cancel | 409 | Request is already CANCELLED and cannot be changed |
| 27 | Decide as USER | PATCH /requests/:id/status | 403 | Access denied: ADMIN role required |
| 28 | Status value PENDING | PATCH /requests/:id/status | 400 | Status must be APPROVED or REJECTED |
| 29 | Reject without remarks | PATCH /requests/:id/status | 400 | Remarks are required when rejecting a request |
| 30 | Approve with remarks | PATCH /requests/:id/status | 200 | Request approved successfully, reviewedBy and reviewedAt set |
| 31 | Reject with remarks | PATCH /requests/:id/status | 200 | Request rejected successfully |
| 32 | Decide an approved request again | PATCH /requests/:id/status | 409 | Request is already APPROVED and cannot be changed |
| 33 | Owner cancels an approved request | PATCH /requests/:id/cancel | 409 | Request is already APPROVED and cannot be changed |
| 34 | All users as ADMIN, then as USER | GET /users | 200, 403 | Users fetched successfully, Access denied: ADMIN role required |
| 35 | One user: valid, malformed, unknown | GET /users/:id | 200, 400, 404 | User fetched successfully, Invalid user id, User not found |
| 36 | Requests of one user | GET /users/:id/requests | 200 | Only that user's requests, empty list if none |
| 37 | Delete a request | DELETE /requests/:id | 404 | Route not found |
| 38 | Delete USER A | DELETE /users/:id | 200 | User and their requests deleted successfully, deletedRequests 2, B's 4 requests remain |
| 39 | Delete a user as USER | DELETE /users/:id | 403 | Access denied: ADMIN role required |
| 40 | Delete the ADMIN account | DELETE /users/:id | 403 | ADMIN account cannot be deleted |
| 41 | Deleted user's old cookie | GET /auth/me | 401 | User no longer exists |
| 42 | Unknown route | GET /abc | 404 | Route not found |

Test 39 runs before 38 in the collection, because it needs USER A to still exist.

## Database check (mern_fsd_bank_requests)

- Two collections: `users` and `requests`
- `user` in a request is stored as an ObjectId
- The PENDING request has no `reviewedBy` or `reviewedAt`
- The APPROVED and REJECTED requests have both
- The CANCELLED request is still in the collection
- USER A's requests are gone, USER B's are still there
- Exactly one ADMIN, and every password is a bcrypt hash
