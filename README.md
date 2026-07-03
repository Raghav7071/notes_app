# Notes App Backend

A production-ready REST API for a Notes application built with Node.js, Express.js, and MongoDB Atlas. Features complete user authentication, full notes management with search/filter/pagination, and enterprise-grade security.

---

## Overview

This backend provides a secure, scalable API that allows users to:
- Register and authenticate using JSON Web Tokens (JWT)
- Create, read, update, and delete personal notes
- Search notes by keyword
- Filter notes by pinned/archived status and tags
- Pin and archive notes
- Paginate and sort results

All responses follow a consistent JSON structure, and all errors are handled gracefully with meaningful messages and proper HTTP status codes.

---

## Features

- **Authentication** — JWT-based signup/login with bcrypt password hashing
- **Authorization** — Every protected route verifies token and note ownership
- **Notes CRUD** — Create, read, update, delete with full input validation
- **Search** — Case-insensitive search across title, content, and tags
- **Filtering** — Filter by isPinned, isArchived, tags
- **Pagination** — Page/limit control with metadata (totalPages, hasNextPage, etc.)
- **Sorting** — Sort by createdAt, updatedAt, or title (ascending/descending)
- **Pin & Archive** — One-click toggle endpoints
- **Security** — Helmet, CORS, rate limiting (strict on auth routes), request size limits
- **Error Handling** — Global error middleware handles all error types uniformly
- **Input Validation** — express-validator on every route with field-level error messages

---

## Folder Structure

```
notes-app-backend/
├── src/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── env.js              # Environment variable validation
│   ├── controllers/
│   │   ├── auth.controller.js  # Signup, login, profile, change password
│   │   └── notes.controller.js # All notes operations
│   ├── middlewares/
│   │   ├── auth.middleware.js    # JWT verification, attaches req.user
│   │   ├── error.middleware.js   # Global error handler
│   │   ├── notFound.middleware.js
│   │   └── validate.middleware.js # express-validator result reader
│   ├── models/
│   │   ├── user.model.js       # User schema + password hashing hook
│   │   └── note.model.js       # Note schema + compound indexes
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── notes.routes.js
│   ├── validators/
│   │   ├── auth.validator.js   # Validation chains for auth routes
│   │   └── notes.validator.js  # Validation chains for notes routes
│   └── utils/
│       ├── ApiError.js         # Custom error class with statusCode
│       ├── asyncHandler.js     # Async error forwarding wrapper
│       ├── jwt.util.js         # Token generation and verification
│       └── response.util.js    # Consistent response helpers
├── docs/
│   ├── overview.md
│   ├── auth-flow.md
│   ├── database-design.md
│   ├── api-docs.md
│   └── viva-qa.md
├── app.js                      # Express app configuration
├── server.js                   # HTTP server startup
├── .env.example                # Environment variable template
├── postman-collection.json     # Complete Postman collection
└── package.json
```

---

## Installation

### Prerequisites

- Node.js >= 18.0.0
- A MongoDB Atlas account (free tier works)
- npm

### Steps

```bash
# 1. Clone the repository
git clone <repository-url>
cd notes-app-backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values (see Environment Variables section)

# 4. Start the development server
npm run dev
```

---

## MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a new cluster (M0 Free Tier is sufficient)
3. Under **Database Access**, create a database user with a username and password
4. Under **Network Access**, add your IP address (or `0.0.0.0/0` for all IPs during development)
5. Click **Connect** on your cluster → **Connect your application** → copy the connection string
6. Replace `<username>`, `<password>` in the connection string with your credentials
7. Paste the full URI as `MONGODB_URI` in your `.env` file

---

## Environment Variables

Copy `.env.example` to `.env` and set the following:

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Port the server listens on | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs — keep this long and random | `your-secret-key` |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |

---

## API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Health Check
```
GET /health
```

---

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/signup` | No | Register a new user |
| POST | `/auth/login` | No | Login and receive JWT |
| GET | `/auth/profile` | Yes | Get current user's profile |
| PUT | `/auth/profile` | Yes | Update user's name |
| PUT | `/auth/change-password` | Yes | Change password |

---

### Notes Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/notes` | Yes | Create a new note |
| GET | `/notes` | Yes | Get all notes (paginated, filtered, sorted) |
| GET | `/notes/search?q=term` | Yes | Search notes by keyword |
| GET | `/notes/:id` | Yes | Get a single note |
| PUT | `/notes/:id` | Yes | Update a note |
| DELETE | `/notes/:id` | Yes | Delete a note |
| PATCH | `/notes/:id/pin` | Yes | Toggle pinned status |
| PATCH | `/notes/:id/archive` | Yes | Toggle archived status |

---

### Query Parameters for GET /notes

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Results per page (max 50) |
| `sort` | string | `-createdAt` | Sort field: `createdAt`, `-createdAt`, `title`, `-title`, `updatedAt`, `-updatedAt` |
| `isPinned` | boolean | — | Filter by pin status (`true`/`false`) |
| `isArchived` | boolean | `false` | Show archived notes (`true`) or non-archived (default) |
| `tags` | string | — | Comma-separated tags to filter by |

---

### Request & Response Examples

#### Signup
```http
POST /api/v1/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

Response `201`:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Create Note
```http
POST /api/v1/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My First Note",
  "content": "This is the note content.",
  "tags": ["personal", "important"]
}
```

Response `201`:
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "note": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "title": "My First Note",
      "content": "This is the note content.",
      "owner": "64f1a2b3c4d5e6f7a8b9c0d1",
      "tags": ["personal", "important"],
      "isPinned": false,
      "isArchived": false,
      "createdAt": "2024-01-15T10:35:00.000Z"
    }
  }
}
```

#### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "fields": [
      { "field": "email", "message": "Please provide a valid email address" },
      { "field": "password", "message": "Password must be at least 8 characters" }
    ]
  }
}
```

---

## HTTP Status Codes Used

| Code | Meaning |
|------|---------|
| 200 | OK — Request succeeded |
| 201 | Created — Resource created |
| 400 | Bad Request — Invalid input |
| 401 | Unauthorized — Missing or invalid token |
| 403 | Forbidden — Authenticated but not authorized |
| 404 | Not Found — Resource does not exist |
| 409 | Conflict — Duplicate resource (e.g. email already exists) |
| 422 | Unprocessable Entity — Validation errors |
| 429 | Too Many Requests — Rate limit exceeded |
| 500 | Internal Server Error — Unexpected server error |

---

## Deployment

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use a strong, randomly-generated `JWT_SECRET` (minimum 64 characters)
- Set `CORS_ORIGIN` to your frontend's domain
- Use MongoDB Atlas with IP whitelist configured for your server

### Platforms
This app can be deployed to **Railway**, **Render**, **Heroku**, or any Node.js hosting platform. The `start` script (`node server.js`) is production-ready.

---

## Future Improvements

- **Refresh Tokens** — Implement rotating refresh tokens for better security
- **Email Verification** — Verify email on signup
- **Password Reset** — Email-based password reset flow
- **Note Sharing** — Allow sharing notes with other users (read-only or editable)
- **File Attachments** — Upload images/files to notes (e.g. via AWS S3)
- **Soft Delete** — Move deleted notes to a trash before permanent removal
- **Real-time Updates** — WebSocket/SSE for live collaboration
- **Unit & Integration Tests** — Jest + Supertest test suite
- **API Rate Limiting per User** — Per-user limits instead of per-IP only
- **Full-Text Search** — MongoDB Atlas Search for more powerful search capability

---

## Security Notes

- Passwords are hashed with bcrypt (salt rounds: 12) — never stored in plain text
- JWTs expire after 7 days by default
- Auth routes are rate-limited to 10 requests per 15 minutes
- All requests are rate-limited to 100 per 15 minutes
- Helmet sets secure HTTP headers automatically
- Request bodies are limited to 10kb to prevent payload attacks
- The `password` field is excluded from all database query results by default
