# API Documentation

## Base URL

```
http://localhost:5000/api/v1
```

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Obtain a token by calling the Signup or Login endpoint.

---

## Response Format

All responses follow this structure:

**Success:**
```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error message",
  "error": { ... }
}
```

---

## Health Check

### GET /health

Checks if the server is running.

**Response 200:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "environment": "development",
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```

---

## Auth Endpoints

### POST /auth/signup

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| name | string | Yes | 2–50 characters |
| email | string | Yes | Valid email format |
| password | string | Yes | Min 8 chars, must contain uppercase, lowercase, and a number |

**Response 201:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2024-01-15T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `409` — Email already registered
- `422` — Validation failed

---

### POST /auth/login

Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJ..."
  }
}
```

**Errors:**
- `401` — Invalid email or password
- `422` — Validation failed

---

### GET /auth/profile

Get the authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

---

### PUT /auth/profile

Update the authenticated user's name.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{ "name": "Jane Doe" }
```

**Response 200:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { "user": { ... } }
}
```

---

### PUT /auth/change-password

Change the authenticated user's password.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "Password123",
  "newPassword": "NewPassword456"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Errors:**
- `401` — Current password is incorrect
- `400` — New password same as current password
- `422` — Validation failed

---

## Notes Endpoints

### POST /notes

Create a new note.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "My Note",
  "content": "Note content here.",
  "tags": ["personal", "work"],
  "isPinned": false,
  "isArchived": false
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| title | string | Yes | Max 200 characters |
| content | string | Yes | — |
| tags | string[] | No | Array of strings, each max 30 chars |
| isPinned | boolean | No | Default: false |
| isArchived | boolean | No | Default: false |

**Response 201:**
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "note": {
      "_id": "...",
      "title": "My Note",
      "content": "Note content here.",
      "owner": "...",
      "tags": ["personal", "work"],
      "isPinned": false,
      "isArchived": false,
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

---

### GET /notes

Get all notes for the authenticated user with pagination, sorting, and filtering.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | integer | 1 | Page number |
| limit | integer | 10 | Results per page (max: 50) |
| sort | string | -createdAt | `createdAt`, `-createdAt`, `title`, `-title`, `updatedAt`, `-updatedAt` |
| isPinned | boolean | — | `true` or `false` |
| isArchived | boolean | false | `true` shows archived notes |
| tags | string | — | Comma-separated: `personal,work` |

**Example:** `GET /notes?page=2&limit=5&sort=-createdAt&isPinned=true`

**Response 200:**
```json
{
  "success": true,
  "message": "Notes fetched successfully",
  "data": {
    "notes": [ { ... }, { ... } ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalNotes": 48,
      "limit": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

### GET /notes/search

Search notes by keyword across title, content, and tags.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| q | string | Yes | Search term |
| page | integer | No | Default: 1 |
| limit | integer | No | Default: 10, max: 50 |

**Example:** `GET /notes/search?q=project&page=1&limit=10`

**Response 200:**
```json
{
  "success": true,
  "message": "Search results fetched successfully",
  "data": {
    "query": "project",
    "notes": [ { ... } ],
    "pagination": { ... }
  }
}
```

---

### GET /notes/:id

Get a single note by ID.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Note fetched successfully",
  "data": { "note": { ... } }
}
```

**Errors:**
- `400` — Invalid ID format
- `404` — Note not found
- `403` — Note belongs to another user

---

### PUT /notes/:id

Update a note. All fields are optional — only provided fields are updated.

**Headers:** `Authorization: Bearer <token>`

**Request Body (all optional):**
```json
{
  "title": "Updated Title",
  "content": "Updated content.",
  "tags": ["new-tag"],
  "isPinned": true,
  "isArchived": false
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Note updated successfully",
  "data": { "note": { ... } }
}
```

---

### DELETE /notes/:id

Permanently delete a note.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Note deleted successfully"
}
```

---

### PATCH /notes/:id/pin

Toggle pinned status. Pinned → Unpinned, Unpinned → Pinned.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Note pinned successfully",
  "data": { "note": { "isPinned": true, ... } }
}
```

---

### PATCH /notes/:id/archive

Toggle archived status. Archived → Unarchived, Unarchived → Archived.

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Note archived successfully",
  "data": { "note": { "isArchived": true, ... } }
}
```

---

## Common Error Responses

### Validation Error (422)
```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "fields": [
      { "field": "email", "message": "Please provide a valid email address" }
    ]
  }
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Note not found"
}
```

### Rate Limited (429)
```json
{
  "success": false,
  "message": "Too many requests from this IP. Please try again after 15 minutes."
}
```
