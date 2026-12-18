# 01 - User Management (CRUD)

REST API to create, read, update and delete users, built with Express, Mongoose and MongoDB.

## Setup

```
npm install
```

Create a `.env` file in this folder:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/userManagement
```

Start the server:

```
npm start
```

## Endpoints

| Operation | Method | Route | Success |
|-----------|--------|-------|---------|
| Health check | GET | /health | 200 |
| addUser | POST | /api/users | 201 |
| getAllUsers | GET | /api/users | 200 |
| getAUser | GET | /api/users/:id | 200 |
| updateUser | PATCH | /api/users/:id | 200 |
| deleteUser | DELETE | /api/users/:id | 200 |

## User fields

- `name` - required
- `email` - required, valid format, unique, saved in lowercase
- `password` - required, 8+ characters with an uppercase, a lowercase and a special character, saved as a bcrypt hash
- `age` - required, 18 or above
- `role` - USER or ADMIN, defaults to USER

The password is never sent back in a response.

## Testing

Import `MERN-FSD User Management.postman_collection.json` into Postman and run the collection, or run it with Newman:

```
newman run "MERN-FSD User Management.postman_collection.json"
```
