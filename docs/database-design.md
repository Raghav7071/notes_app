# Database Design

## Database: MongoDB Atlas

MongoDB is a **NoSQL document database**. Data is stored as BSON documents (similar to JSON) inside collections. There is no fixed table structure — schemas are enforced at the application level by Mongoose.

---

## Collections

### 1. users

Stores registered user accounts.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `_id` | ObjectId | Auto-generated | Primary key |
| `name` | String | Required, 2–50 chars, trimmed | |
| `email` | String | Required, unique, lowercase | Index on this field |
| `password` | String | Required, min 8 chars | Stored as bcrypt hash, `select: false` |
| `createdAt` | Date | Auto (timestamps) | |
| `updatedAt` | Date | Auto (timestamps) | |

**Unique index:** `email`

---

### 2. notes

Stores notes created by users.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `_id` | ObjectId | Auto-generated | Primary key |
| `title` | String | Required, max 200 chars, trimmed | |
| `content` | String | Required | |
| `owner` | ObjectId | Required, ref: 'User' | Foreign key to users collection |
| `tags` | [String] | Optional, each max 30 chars, lowercase | |
| `isPinned` | Boolean | Default: false | |
| `isArchived` | Boolean | Default: false | |
| `createdAt` | Date | Auto (timestamps) | |
| `updatedAt` | Date | Auto (timestamps) | |

**Indexes:**
- `{ owner: 1, createdAt: -1 }` — Most common query (all notes by user, newest first)
- `{ owner: 1, isPinned: 1 }` — Filter pinned notes
- `{ owner: 1, isArchived: 1 }` — Filter archived notes
- `{ title: 'text', content: 'text' }` — Text search index

---

## Relationships

```
users
  _id ────────────────────────────────┐
                                      │
notes                                 │
  owner (ObjectId) ────── ref ────────┘
```

This is a **one-to-many relationship**: one user can have many notes, but each note belongs to exactly one user.

In MongoDB, this is implemented using a **reference** (the `owner` field stores the user's `_id`). This is preferred over embedding notes inside the user document because:
- Notes can grow large in number
- Notes are queried independently
- Individual note updates don't require loading the entire user document

---

## Ownership Enforcement

Every notes controller method calls `findOwnedNote(noteId, userId)` before any operation:

```javascript
const note = await Note.findById(noteId);
if (!note) throw new ApiError(404, 'Note not found');
if (note.owner.toString() !== userId.toString()) {
  throw new ApiError(403, 'You are not authorized to access this note');
}
```

This ensures users can never read, update, delete, pin, or archive another user's notes.

---

## Why MongoDB?

| Advantage | Explanation |
|-----------|-------------|
| Flexible schema | Notes can have optional fields (tags, etc.) without ALTER TABLE |
| JSON-native | Data structure matches what the API sends and receives |
| Horizontal scaling | MongoDB Atlas handles sharding for scale |
| Atlas free tier | Perfect for development and small projects |
| Mongoose ODM | Provides schema validation and a clean query API |

---

## Mongoose Schema vs MongoDB Collection

Mongoose does **not** enforce the schema at the database level — MongoDB itself is schemaless. Mongoose validates data at the **application level** before writing to the database. This means:

- If you write directly to MongoDB (bypassing Mongoose), the schema is not enforced
- `required`, `minlength`, `match`, and other validators run only when using Mongoose models
