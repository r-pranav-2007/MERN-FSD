# Exercise 01 - Test Results

Tested on 18-12-2026 against a local MongoDB database. All 26 test cases passed.

The same cases are in the Postman collection `MERN-FSD User Management.postman_collection.json`.

| # | Test | Request | Status | Result |
|---|------|---------|--------|--------|
| 1 | Health check | GET /health | 200 | Server is running |
| 2 | Create valid user (no role) | POST /api/users | 201 | User created successfully, role USER, no password |
| 3 | Create user with role ADMIN | POST /api/users | 201 | role ADMIN |
| 4 | Invalid role (MANAGER) | POST /api/users | 400 | Validation failed - Role must be either USER or ADMIN |
| 5 | Missing name | POST /api/users | 400 | Validation failed - Name is required |
| 6 | Invalid email (arun@, abc.com) | POST /api/users | 400 | Validation failed - Please enter a valid email (both cases) |
| 7 | Password shorter than 8 | POST /api/users | 400 | Validation failed |
| 8 | Password with no uppercase | POST /api/users | 400 | Validation failed |
| 9 | Password with no lowercase | POST /api/users | 400 | Validation failed |
| 10 | Password with no special character | POST /api/users | 400 | Validation failed |
| 11 | Age = 17 | POST /api/users | 400 | Validation failed - Age must be 18 or above |
| 12 | Age = 18 | POST /api/users | 201 | User created successfully |
| 13 | Duplicate email | POST /api/users | 409 | Email already exists |
| 14 | Get all users | GET /api/users | 200 | count and data array, no passwords |
| 15 | Get user by valid id | GET /api/users/:id | 200 | Returns the user |
| 16 | Get user, id not in DB | GET /api/users/:id | 404 | User not found |
| 17 | Get user, malformed id (123) | GET /api/users/123 | 400 | Invalid user id |
| 18 | Update age only | PATCH /api/users/:id | 200 | User updated successfully, other fields unchanged |
| 19 | Update with age = 15 | PATCH /api/users/:id | 400 | Validation failed - Age must be 18 or above |
| 20 | Update email to an existing one | PATCH /api/users/:id | 409 | Email already exists |
| 21 | Update password (valid) | PATCH /api/users/:id | 200 | User updated successfully, new bcrypt hash saved |
| 22 | Update password (weak) | PATCH /api/users/:id | 400 | Validation failed |
| 23 | Update with empty body | PATCH /api/users/:id | 400 | No fields provided to update |
| 24 | Delete existing user | DELETE /api/users/:id | 200 | User deleted successfully |
| 25 | Delete the same user again | DELETE /api/users/:id | 404 | User not found |
| 26 | Unknown route | GET /api/abc | 404 | JSON: Route not found: /api/abc |

## Database checks

- Every document has name, email, password, age, role, createdAt and updatedAt.
- The stored password is a bcrypt hash starting with `$2`.
- Users created without a role have role USER.
- There is a unique index on email.
- After a PATCH, the changed field and updatedAt are updated.
- After a DELETE, the document is gone.
