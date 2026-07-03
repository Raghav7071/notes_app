# Authentication Flow

## Overview

This project uses **JWT (JSON Web Token)** for stateless authentication. There is no session stored on the server — the token itself contains all the information needed to identify the user.

---

## Signup Flow

```
Client                          Server
  │                               │
  │  POST /auth/signup             │
  │  { name, email, password }    │
  │ ─────────────────────────────►│
  │                               │
  │                     Validate input (express-validator)
  │                               │
  │                     Check if email already exists
  │                               │
  │                     Hash password (bcrypt, 12 rounds)
  │                               │
  │                     Save user to MongoDB
  │                               │
  │                     Generate JWT (userId as payload)
  │                               │
  │◄──────────────────────────────│
  │  201 Created                  │
  │  { user: {...}, token: "..." } │
```

---

## Login Flow

```
Client                          Server
  │                               │
  │  POST /auth/login              │
  │  { email, password }          │
  │ ─────────────────────────────►│
  │                               │
  │                     Validate input
  │                               │
  │                     Find user by email
  │                     (with .select('+password') — bypasses select:false)
  │                               │
  │                     bcrypt.compare(plain, hashed)
  │                               │
  │                     Generate JWT
  │                               │
  │◄──────────────────────────────│
  │  200 OK                       │
  │  { user: {...}, token: "..." } │
```

**Note:** If email doesn't exist OR password is wrong, the same error is returned: `"Invalid email or password"`. This is intentional — revealing which one is wrong would allow user enumeration attacks.

---

## Protected Route Flow

```
Client                          Server
  │                               │
  │  GET /notes                   │
  │  Authorization: Bearer <JWT>  │
  │ ─────────────────────────────►│
  │                               │
  │                     protect middleware:
  │                     1. Extract token from Authorization header
  │                     2. jwt.verify(token, JWT_SECRET)
  │                     3. Decode userId from payload
  │                     4. Fetch user from MongoDB
  │                     5. Attach user to req.user
  │                               │
  │                     Controller runs
  │                               │
  │◄──────────────────────────────│
  │  200 OK  { notes: [...] }     │
```

---

## JWT Structure

A JWT has three parts separated by dots: `header.payload.signature`

**Header:**
```json
{ "alg": "HS256", "typ": "JWT" }
```

**Payload (what we store):**
```json
{
  "userId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "iat": 1705312200,
  "exp": 1705917000
}
```

**Signature:**  
`HMACSHA256(base64(header) + "." + base64(payload), JWT_SECRET)`

The signature is what makes the token tamper-proof. If anyone changes the payload, the signature won't match and the token is rejected.

---

## Token Errors Handled

| Error | Cause | Response |
|-------|-------|----------|
| No token provided | Missing Authorization header | 401 — Access denied |
| Invalid token | Token tampered / wrong secret | 401 — Invalid token |
| Expired token | Token past its expiry time | 401 — Session expired |
| User deleted | User removed after token issued | 401 — Account no longer exists |

---

## Password Hashing

Passwords are never stored in plain text. The flow:

1. User provides `"Password123"`
2. `bcrypt.hash("Password123", 12)` → `"$2a$12$9sdK...randomHash"`
3. Only the hash is stored in MongoDB
4. On login: `bcrypt.compare(plainText, hash)` — returns `true` or `false`

The `12` in `bcrypt.hash` is the **salt rounds**. More rounds = more secure but slower. 12 is the production-standard value.

The `password` field in the User model has `select: false`, meaning it is **never returned** in any query unless you explicitly call `.select('+password')`.
