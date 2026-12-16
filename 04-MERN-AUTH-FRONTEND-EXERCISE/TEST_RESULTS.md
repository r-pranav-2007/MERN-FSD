# Exercise 04 - Test Results

Tested on 16-12-2026.

- Frontend: https://mern-fsd-seven.vercel.app
- Backend: https://mern-fsd-dj57.onrender.com/health

Tests 1 to 28 were run on localhost with an automated script in Chrome, using the Exercise 3 backend running locally with a temporary database. Tests 6, 11, 12, 15, 21, 29 and 30 were run the same way on the Vercel site. All 30 passed.

`/auth` means `/api/auth`.

| # | Test | Status | Result | Local | Vercel |
|---|------|--------|--------|-------|--------|
| 1 | Open the app as a guest | 401 from GET /auth/me | Form shows, no error displayed | Pass | |
| 2 | Submit empty register form | no request | Error under all 4 fields | Pass | |
| 3 | Invalid email (arun@, abc.com) | no request | Please enter a valid email address | Pass | |
| 4 | Weak passwords (short, no upper, no lower, no special) | no request | An error for each case | Pass | |
| 5 | Age 17, empty and 18.5 | no request | An age error for each case | Pass | |
| 6 | Valid registration | 201 | Goes to /login with the success note, no role in the request body | Pass | Pass |
| 7 | Register the same email again | 409 | Email already exists | Pass | |
| 8 | Submit empty login form | no request | Error under both fields | Pass | |
| 9 | Login with unknown email | 404 | User not found with this email | Pass | |
| 10 | Login with wrong password | 401 | Incorrect password | Pass | |
| 11 | Valid login | 200 | Goes to /dashboard | Pass | Pass |
| 12 | Check the cookie | - | `token` is HttpOnly and SameSite Strict (also Secure on Vercel), not visible in document.cookie | Pass | Pass |
| 13 | Check the login response body | 200 | Has the user, no token and no password | Pass | |
| 14 | Look at the dashboard | - | Name, email, age and role shown, heading Customer Dashboard | Pass | |
| 15 | Refresh /dashboard | 200 from GET /auth/me | Checking session... and then the dashboard, login page never shows | Pass | Pass |
| 16 | Open /dashboard in a new tab | - | Still logged in | Pass | |
| 17 | Open /login and /register while logged in | - | Goes to /dashboard | Pass | |
| 18 | Reload profile | 200 | Age changed in the database shows on the page | Pass | |
| 19 | Delete the cookie, click Reload profile | 401 | Goes to /login, Session expired. Please log in again. | Pass | |
| 20 | Edit the cookie, click Reload profile | 401 | Invalid token, goes to /login | Pass | |
| 21 | Logout | 200 | Goes to /login, cookie removed | Pass | Pass |
| 22 | Press Back after logout | - | Dashboard is not shown | Pass | |
| 23 | Open /dashboard when logged out | - | Goes to /login | Pass | |
| 24 | Delete the cookie, click Logout | 401 | Still goes to /login, no error | Pass | |
| 25 | Login as ADMIN | 200 | Heading Admin Dashboard, role ADMIN | Pass | |
| 26 | Open /abc | - | Page not found, with a link to / | Pass | |
| 27 | Login while offline | no response | Cannot reach the server. Please try again. | Pass | |
| 28 | Double click the submit button | one request | Checked on login and register | Pass | |
| 29 | Refresh /dashboard and /login on Vercel | 200 | Page loads, no Vercel 404 | | Pass |
| 30 | Check the Network tab on Vercel | - | Calls go only to the Vercel domain, cookie domain is mern-fsd-seven.vercel.app | | Pass |

## Notes

**Test 15 and 18:** `/auth/me` can also show 304 in the Network tab. It means the data has not changed since the last call. With "Disable cache" ticked it shows 200.

**Test 22** failed the first time. The browser kept an old copy of the dashboard and showed it on Back. Now `AuthContext.jsx` reloads the page when this happens, so the session is checked again.
