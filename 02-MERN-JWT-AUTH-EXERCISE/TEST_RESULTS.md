# Exercise 02 - Test Results

Tested on 14-12-2026 with the Postman collection `MERN-FSD JWT Auth.postman_collection.json`.

- Postman Runner: 46 requests, 111 checks, 111 passed, 0 failed
- Newman: same result, full report in `test-report.html` (open it in a browser)
- Tests 16 and 41 were done by hand (see the notes at the bottom)

`/auth` means `/api/auth` and `/users` means `/api/users`.

| # | Test | Request | Status | Message / Result |
|---|------|---------|--------|------------------|
| 1 | Health check | GET /health | 200 | Server is running |
| 2 | Register valid user | POST /auth/register | 201 | User registered successfully, role USER, no password, no Set-Cookie |
| 3 | Register with role ADMIN in body | POST /auth/register | 201 | role is still USER |
| 4 | Register invalid email | POST /auth/register | 400 | Validation failed |
| 5 | Register weak password (short, no upper, no lower, no special) | POST /auth/register | 400 | Validation failed (all 4 cases) |
| 6 | Register age 17 | POST /auth/register | 400 | Validation failed - Age must be 18 or above |
| 7 | Register duplicate email | POST /auth/register | 409 | Email already exists |
| 8 | Login without password | POST /auth/login | 400 | Email and password are required |
| 9 | Login unknown email | POST /auth/login | 404 | User not found with this email |
| 10 | Login wrong password | POST /auth/login | 401 | Incorrect password |
| 11 | Login valid | POST /auth/login | 200 | Login successful, cookie `token` set with HttpOnly, SameSite=Strict, 1 day |
| 12 | Check login response body | POST /auth/login | 200 | No token and no password in the body |
| 13 | Get current user with cookie | GET /auth/me | 200 | Returns the logged in user |
| 14 | Get current user, no cookie | GET /auth/me | 401 | Not authorized, please login |
| 15 | Edited cookie value | GET /auth/me | 401 | Invalid token |
| 16 | Expired token (JWT_EXPIRES_IN=10s) | GET /auth/me | 401 | Token expired, please login again |
| 17 | USER gets all users | GET /users | 403 | Access denied: ADMIN role required |
| 18 | USER gets own profile | GET /users/:ownId | 200 | User fetched successfully |
| 19 | USER gets another user's profile | GET /users/:otherId | 403 | Access denied: you can only access your own profile |
| 20 | USER updates own age | PATCH /users/:ownId | 200 | User updated successfully |
| 21 | USER sends role in PATCH | PATCH /users/:ownId | 403 | Only ADMIN can change a role |
| 22 | USER updates another user | PATCH /users/:otherId | 403 | Access denied: you can only access your own profile |
| 23 | USER deletes own account | DELETE /users/:ownId | 403 | Access denied: ADMIN role required |
| 24 | Run createAdmin script, login as admin | POST /auth/login | 200 | Login successful, role ADMIN |
| 25 | ADMIN gets all users | GET /users | 200 | Users fetched successfully, array, no passwords |
| 26 | ADMIN gets any user | GET /users/:id | 200 | User fetched successfully |
| 27 | ADMIN changes another user's role to ADMIN | PATCH /users/:id | 200 | User updated successfully (changed back to USER after) |
| 28 | ADMIN updates age to 15 | PATCH /users/:id | 400 | Validation failed |
| 29 | ADMIN updates email to an existing one | PATCH /users/:id | 409 | Email already exists |
| 30 | ADMIN sends empty body | PATCH /users/:id | 400 | No fields provided to update |
| 31 | ADMIN updates password with a weak value | PATCH /users/:id | 400 | Validation failed |
| 32 | ADMIN updates password with a valid value | PATCH /users/:id | 200 | User updated successfully, new hash in Compass, login works with new password |
| 33 | Malformed id (123) | GET /users/123 | 400 | Invalid user id |
| 34 | Valid id not in DB | GET /users/:id | 404 | User not found |
| 35 | ADMIN deletes a USER | DELETE /users/:id | 200 | User deleted successfully |
| 36 | Deleted user's old cookie | GET /auth/me | 401 | User no longer exists |
| 37 | Logout, then call a protected route | POST /auth/logout, GET /auth/me | 200, 401 | Logged out successfully, then Not authorized, please login |
| 38 | Copied token sent after logout | GET /auth/me | 200 | Still works - JWT is stateless (Section 2.5) |
| 39 | Logout without logging in | POST /auth/logout | 401 | Not authorized, please login |
| 40 | POST /api/users and an unknown route | POST /users, GET /abc | 404 | Route not found |
| 41 | Run createAdmin twice | node scripts/createAdmin.js | - | 1st: Admin created successfully, 2nd: An ADMIN already exists, no new admin created |

## Notes

**Test 16** was done by hand: set `JWT_EXPIRES_IN=10s` in `.env`, restarted the server, logged in, waited 15 seconds and called `GET /api/auth/me`. Got `401 Token expired, please login again`. Then set it back to `1d`.

**Test 41** was done in the terminal by running `node scripts/createAdmin.js` twice. After that, `ADMIN_PASSWORD` was removed from `.env`.

**About the collection:** every run uses new emails (like `arun48213@example.com`), so it can be run again without clearing the database. The token is read from the `Set-Cookie` header of the login response and sent in the `Cookie` header of the next requests.

## MongoDB Compass

- Database `mern_fsd_jwt_auth`, collection `users`
- Users registered through the API have role `USER`
- Exactly one document with role `ADMIN`, created by the script
- Every password is a bcrypt hash starting with `$2b$`
- Indexes tab shows `email_1` as UNIQUE
- No token is stored in the database
