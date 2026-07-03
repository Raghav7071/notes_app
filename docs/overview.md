# Project Overview

## What Is This?

This is a **Notes App Backend API** — a server-side application that manages user accounts and personal notes. It exposes a REST API that any frontend (web, mobile, Postman) can call over HTTP.

## Tech Stack

| Technology | Role |
|---|---|
| **Node.js** | JavaScript runtime environment (runs JS outside the browser) |
| **Express.js** | Web framework for handling HTTP requests and routing |
| **MongoDB Atlas** | Cloud-hosted NoSQL database |
| **Mongoose** | ODM (Object-Document Mapper) for MongoDB — defines schemas and models |
| **JWT** | Stateless authentication tokens |
| **bcryptjs** | Password hashing library |
| **express-validator** | Input validation and sanitization |
| **Helmet** | Sets secure HTTP headers |
| **cors** | Controls which origins can access the API |
| **express-rate-limit** | Limits repeated requests to prevent abuse |
| **morgan** | HTTP request logger |
| **dotenv** | Loads environment variables from `.env` file |
| **nodemon** | Auto-restarts server on file changes (dev only) |

## Why ES Modules?

The project uses `"type": "module"` in `package.json`, which enables native ES Modules (`import`/`export`) instead of CommonJS (`require`/`module.exports`). This is the modern standard and aligns with browser JavaScript.

## Architecture Pattern: MVC

The project follows the **Model-View-Controller** pattern:

- **Model** — Defines the data structure and database schema (`src/models/`)
- **View** — JSON responses (there is no HTML; the "view" is the API response)
- **Controller** — Contains the business logic for each route (`src/controllers/`)

Additional layers:
- **Routes** — Map HTTP methods + URLs to controller functions
- **Middlewares** — Functions that run before the controller (auth check, validation, rate limiting)
- **Validators** — Input validation rule sets
- **Utils** — Shared helper functions (error class, async wrapper, JWT helpers)

## Request Lifecycle

```
HTTP Request
    │
    ▼
Express App (app.js)
    │
    ├── Helmet (security headers)
    ├── CORS (origin check)
    ├── Rate Limiter
    ├── Morgan (logging)
    ├── Body Parser
    │
    ▼
Router (routes/)
    │
    ├── Validator chain (express-validator)
    ├── validate middleware (reads errors)
    ├── protect middleware (JWT check) — protected routes only
    │
    ▼
Controller (controllers/)
    │
    ├── Business logic
    ├── Mongoose queries
    │
    ▼
Response: { success, message, data }
    OR
Error → next(err) → errorHandler middleware
```
