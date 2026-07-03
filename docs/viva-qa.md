# Viva Questions & Answers

## Node.js & Express

**Q: What is Node.js?**  
A: Node.js is a JavaScript runtime built on Chrome's V8 engine. It allows JavaScript to run on the server side. It uses an event-driven, non-blocking I/O model which makes it efficient for handling many concurrent connections.

**Q: What is Express.js and why did you use it?**  
A: Express.js is a minimal, unopinionated web framework for Node.js. It provides a simple API for defining routes, handling HTTP methods, and using middleware. I used it because it's lightweight, widely used in production, and doesn't force a specific project structure.

**Q: What is middleware in Express?**  
A: Middleware is a function with access to `(req, res, next)`. It can modify the request/response, end the request-response cycle, or call `next()` to pass control to the next middleware. In this project, examples include: JWT verification (`protect`), input validation (`validate`), error handling, CORS, Helmet, and rate limiting.

**Q: What is the difference between `app.use()` and `router.use()`?**  
A: `app.use()` mounts middleware globally on the application. `router.use()` mounts middleware only for routes within that specific router. In this project, `router.use(protect)` applies JWT auth only to notes routes without affecting auth routes.

**Q: What is the order of middleware? Why does it matter?**  
A: Express runs middleware in the order they are registered. This matters because:
- `helmet()` and `cors()` must run before routes to set headers on every response
- `express.json()` must run before controllers to parse the request body
- The 404 handler must come after all routes
- The global error handler must be last (and must have 4 params: `err, req, res, next`)

---

## REST API

**Q: What is a REST API?**  
A: REST (Representational State Transfer) is an architectural style for building APIs. Key principles:
- **Stateless** — Each request contains all information needed; no server-side sessions
- **Client-Server** — Frontend and backend are separate
- **Uniform Interface** — Use standard HTTP methods (GET, POST, PUT, DELETE, PATCH)
- **Resources** — Everything is a resource identified by a URL (e.g. `/notes/123`)

**Q: What HTTP methods did you use and when?**  
A: `GET` — Retrieve data. `POST` — Create a resource. `PUT` — Replace/update a resource (full update). `PATCH` — Partial update (used for toggle pin/archive). `DELETE` — Remove a resource.

**Q: What is the difference between PUT and PATCH?**  
A: `PUT` replaces the entire resource. `PATCH` applies a partial update. I used `PATCH` for toggling pin/archive because we only change one field, not the whole note.

**Q: Why did you use `/api/v1/` as the base path?**  
A: Versioning the API (`v1`) allows future breaking changes to be released as `v2` without disrupting existing clients. It's a production best practice.

---

## Authentication & JWT

**Q: What is JWT (JSON Web Token)?**  
A: JWT is a compact, self-contained token that encodes user information and can be verified using a secret key. It has three parts separated by dots: `header.payload.signature`. The server signs the token on login; the client sends it on every subsequent request. The server verifies the signature without needing to query the database for session data.

**Q: Is JWT stateless? What does that mean?**  
A: Yes. Stateless means the server stores no session information. All information needed to authenticate the user is inside the token itself. This makes the API horizontally scalable — any server can verify the token without shared session storage.

**Q: What is the difference between authentication and authorization?**  
A: Authentication = verifying who you are (login, JWT check). Authorization = verifying what you are allowed to do (checking if you own the note before updating it).

**Q: How do you prevent one user from accessing another user's notes?**  
A: After fetching a note by ID, I compare `note.owner.toString()` with `req.user._id.toString()`. If they don't match, I throw a `403 Forbidden` error. This is done in the `findOwnedNote` helper used by all note handlers.

**Q: What is `select: false` on the password field?**  
A: It tells Mongoose to exclude the `password` field from query results by default. This means even if someone forgets to omit the password in a response, it won't be there. To explicitly include it (for login), you must call `.select('+password')`.

**Q: Why do you return the same error for wrong email and wrong password?**  
A: To prevent **user enumeration attacks**. If we returned "Email not found" or "Wrong password" separately, an attacker could determine which emails are registered by trying different ones.

---

## Password Security

**Q: What is bcrypt and why is it better than MD5/SHA256?**  
A: bcrypt is a password hashing function specifically designed for passwords. Unlike MD5/SHA256 which are fast (designed for checksums/data integrity), bcrypt is deliberately slow. This makes brute-force attacks impractical. It also includes a built-in salt to prevent rainbow table attacks.

**Q: What are salt rounds in bcrypt?**  
A: Salt rounds (also called cost factor) control how many times the hashing algorithm iterates. With 12 rounds, bcrypt performs 2^12 = 4096 iterations. This makes each hash take ~100ms — acceptable for login but computationally expensive for an attacker trying millions of passwords.

**Q: What is a salt?**  
A: A salt is a random value added to the password before hashing. Even if two users have the same password, their hashes will be different because each has a unique salt. bcrypt generates and stores the salt automatically as part of the hash string.

---

## MongoDB & Mongoose

**Q: What is MongoDB?**  
A: MongoDB is a NoSQL document database. Data is stored as JSON-like documents (BSON) in collections. It is schema-flexible, meaning documents in the same collection can have different fields.

**Q: What is Mongoose?**  
A: Mongoose is an ODM (Object-Document Mapper) for MongoDB. It provides a schema-based solution to model application data, adds validation, and provides a clean query API.

**Q: What is the difference between SQL and MongoDB?**  
A: SQL stores data in tables with fixed schemas and uses relationships via JOINs. MongoDB stores data in flexible documents and uses references or embedding for relationships. SQL is ACID-compliant by default; MongoDB is more optimized for horizontal scaling and performance.

**Q: What is an index in MongoDB and why did you add them?**  
A: An index is a data structure that speeds up queries. Without indexes, MongoDB scans every document in a collection (full collection scan). I added compound indexes like `{ owner: 1, createdAt: -1 }` because the most common query is "all notes by this user, sorted by newest first." This index makes that query O(log n) instead of O(n).

**Q: What is a Mongoose pre-save hook?**  
A: It's a function that runs automatically before a document is saved to the database. I used `userSchema.pre('save', ...)` to hash the password. The `isModified('password')` check ensures we only re-hash when the password field actually changes (not on every profile update).

**Q: What is ObjectId in MongoDB?**  
A: ObjectId is a 12-byte BSON type used as the default primary key (`_id`). It is generated by MongoDB and includes a timestamp, machine identifier, and a counter, making it globally unique without requiring a central ID server.

---

## Security

**Q: What is Helmet and why is it important?**  
A: Helmet sets various HTTP response headers that protect against common web vulnerabilities: Content Security Policy, X-Frame-Options (clickjacking), HSTS (forces HTTPS), X-Content-Type-Options (MIME sniffing), etc. It's a security baseline for any Express app.

**Q: What is CORS?**  
A: Cross-Origin Resource Sharing. Browsers block JavaScript from making requests to a different domain by default. The CORS middleware adds the `Access-Control-Allow-Origin` header to tell browsers which origins are allowed to call the API. This prevents unauthorized frontend apps from using the API.

**Q: What is rate limiting and why is it needed?**  
A: Rate limiting restricts how many requests an IP can make in a time window. It prevents brute-force attacks (trying many passwords), denial-of-service attacks, and API abuse. I set stricter limits on auth routes (10 per 15 min) vs. general routes (100 per 15 min).

**Q: What is input validation and why is it important?**  
A: Input validation checks that user-provided data meets expected rules (required, correct type, length limits, format). Without it, malicious users could send unexpected data that crashes the server, corrupts the database, or creates security vulnerabilities.

---

## Error Handling

**Q: What is the `asyncHandler` wrapper?**  
A: It wraps an async controller function in a `Promise.resolve().catch(next)` wrapper. Without it, if an async function throws an error, Express won't catch it and the server will hang or crash. With `asyncHandler`, any thrown error is automatically forwarded to `next(err)` and handled by the global error middleware.

**Q: What is the global error handler? How does Express know it's an error handler?**  
A: Express identifies error-handling middleware by its 4-parameter signature: `(err, req, res, next)`. It is placed last in `app.js` so it catches any error that falls through from routes or other middleware.

**Q: What is the difference between 401 and 403?**  
A: `401 Unauthorized` means the user is not authenticated (no token or invalid token). `403 Forbidden` means the user is authenticated but not authorized to access this resource (valid token, but trying to access someone else's note).

**Q: What is a 422 status code?**  
A: Unprocessable Entity. The request body is syntactically valid JSON, but the data fails semantic validation (e.g., email format is wrong, required field is missing). It's more specific than 400 for validation failures.

---

## Architecture

**Q: Why did you separate `app.js` from `server.js`?**  
A: `server.js` starts the HTTP server and connects to the database. `app.js` creates and configures the Express application. This separation allows `app.js` to be imported in tests without starting a real server or connecting to MongoDB.

**Q: What is MVC architecture?**  
A: Model-View-Controller. Model = data structure (Mongoose schema). View = response sent to client (JSON). Controller = business logic. This separation makes code easier to maintain, test, and scale. Each layer has one responsibility.

**Q: Why did you create a custom `ApiError` class?**  
A: To throw errors with HTTP status codes from any layer of the application. Instead of `throw new Error('Not found')` with no status code, I throw `new ApiError(404, 'Note not found')`. The global error handler then reads `.statusCode` to send the correct HTTP status.

**Q: What is the `asyncHandler` pattern?**  
A: Instead of wrapping every controller in try/catch, `asyncHandler(fn)` returns a new function that calls `fn(req, res, next)` and catches any rejection with `.catch(next)`, forwarding it to Express's error middleware. It keeps controllers clean and free of repetitive error handling boilerplate.

**Q: What are environment variables and why should sensitive data be stored there?**  
A: Environment variables are key-value pairs set in the OS environment (or a `.env` file) rather than in code. Secrets like database passwords and JWT keys should not be hardcoded because they would be exposed in version control history. With `.env`, the secrets file is gitignored and never committed.

---

## Pagination

**Q: How did you implement pagination?**  
A: I use `page` and `limit` query parameters. The number of documents to skip is `(page - 1) * limit`. MongoDB's `.skip()` and `.limit()` methods handle this. I also run a parallel `countDocuments()` query to get the total count and calculate `totalPages`, `hasNextPage`, and `hasPrevPage` metadata.

**Q: Why do you run `find()` and `countDocuments()` in `Promise.all()`?**  
A: Running them with `Promise.all()` executes both queries concurrently instead of sequentially, reducing total response time roughly by half.
