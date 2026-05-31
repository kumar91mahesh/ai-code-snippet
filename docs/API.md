# API Reference

Base URL (local): `http://localhost:5000`

All protected routes require a header:
```
Authorization: Bearer <token>
```

---

## Health

### `GET /api/health`
Returns server status. No auth.

**200**
```json
{ "status": "ok", "message": "AI Code Snippet Vault API is running", "timestamp": "..." }
```

---

## Auth

### `POST /api/auth/signup`
**Body**
```json
{ "name": "Mahesh", "email": "mahesh@example.com", "password": "secret123" }
```
**201**
```json
{
  "token": "eyJhbGciOi...",
  "user": { "_id": "...", "name": "Mahesh", "email": "mahesh@example.com", "createdAt": "...", "updatedAt": "..." }
}
```
Errors: `400` missing fields / password < 6 chars · `409` email already exists.

### `POST /api/auth/login`
**Body**
```json
{ "email": "mahesh@example.com", "password": "secret123" }
```
**200** — same `{ token, user }` shape as signup.
Error: `401 { "message": "Invalid email or password" }`.

### `GET /api/auth/me` *(protected)*
**200**
```json
{ "user": { "_id": "...", "name": "Mahesh", "email": "mahesh@example.com", "createdAt": "...", "updatedAt": "..." } }
```
Errors: `401` no token / invalid / expired.

---

## Categories

All category routes are **protected** (`Authorization: Bearer <token>`).
Categories are scoped per user; you only ever see/modify your own.

### `POST /api/categories`
**Body**
```json
{ "name": "React", "color": "#61dafb" }
```
`color` is optional (defaults to `#6366f1`).

**201**
```json
{
  "category": {
    "_id": "...", "name": "React", "color": "#61dafb",
    "userId": "...", "createdAt": "...", "updatedAt": "..."
  }
}
```
Errors: `400` name missing · `409` duplicate name for this user.

### `GET /api/categories`
Returns all of the user's categories, newest first.

**200**
```json
{ "count": 1, "categories": [ { "_id": "...", "name": "React", "color": "#61dafb", ... } ] }
```

### `PUT /api/categories/:id`
**Body** (any subset)
```json
{ "name": "React Hooks", "color": "#22d3ee" }
```
**200** — `{ "category": { ... } }`.
Errors: `400` invalid id / empty name · `404` not found · `409` duplicate name.

### `DELETE /api/categories/:id`
Deletes the category and **uncategorizes** its snippets (sets their `categoryId` to `null`); snippets are not deleted.

**200**
```json
{ "message": "Category deleted", "id": "..." }
```
Errors: `400` invalid id · `404` not found.

---

## Snippets

All snippet routes are **protected** and scoped per user.

### `POST /api/snippets`
**Body**
```json
{
  "title": "useEffect cleanup",
  "language": "JavaScript",
  "code": "useEffect(()=>{ return ()=>cleanup() }, [])",
  "description": "cleanup pattern",
  "tags": ["React", "Hooks"],
  "favorite": false,
  "categoryId": "<categoryId | null>"
}
```
Only `title` and `code` are required. `language` is lowercased; `tags` are trimmed + lowercased. `categoryId` is optional and must reference a category you own (else `400`).

**201**
```json
{
  "snippet": {
    "_id": "...", "title": "useEffect cleanup", "language": "javascript",
    "code": "...", "description": "cleanup pattern",
    "tags": ["react", "hooks"], "favorite": false,
    "copyCount": 0, "lastUsedAt": null,
    "categoryId": "...", "userId": "...",
    "createdAt": "...", "updatedAt": "..."
  }
}
```
Errors: `400` missing title/code, `tags` not an array, or invalid/unowned `categoryId`.

### `GET /api/snippets`
Returns the user's snippets with optional filtering, sorting, and pagination.
`categoryId` is **populated** with `{ name, color }`.

**Query parameters**
| Param      | Example                | Behavior                                              |
|------------|------------------------|-------------------------------------------------------|
| `search`   | `?search=range`        | Case-insensitive match on **title OR code**           |
| `category` | `?category=<id>`       | Filter by category. Use `none` for uncategorized      |
| `language` | `?language=javascript` | Exact match (lowercased)                              |
| `favorite` | `?favorite=true`       | Favorites only                                        |
| `sort`     | `?sort=newest`         | `newest` (default), `oldest`, `recent`, `popular`     |
| `page`     | `?page=1`              | Page number (default 1)                               |
| `limit`    | `?limit=50`            | Page size (default 50, max 100)                       |

Filters combine, e.g. `?search=hook&language=javascript&favorite=true&sort=popular`.

Sort keys: `newest`/`oldest` → `createdAt`; `recent` → `lastUsedAt` desc; `popular` → `copyCount` desc.

**200**
```json
{
  "count": 2,
  "total": 2,
  "page": 1,
  "limit": 50,
  "snippets": [
    {
      "_id": "...", "title": "useEffect cleanup", "language": "javascript",
      "code": "...", "tags": ["react", "hooks"], "favorite": true,
      "copyCount": 1, "lastUsedAt": "...",
      "categoryId": { "_id": "...", "name": "React", "color": "#61dafb" },
      "createdAt": "...", "updatedAt": "..."
    }
  ]
}
```

### `GET /api/snippets/:id`
**200** — `{ "snippet": { ... } }` (with populated `categoryId`).
Errors: `400` invalid id · `404` not found.

### `PUT /api/snippets/:id`
Partial update — send any subset of the create fields.
**Body**
```json
{ "title": "useEffect cleanup (updated)", "favorite": true }
```
**200** — `{ "snippet": { ... } }`.
Errors: `400` invalid id / empty title or code / bad `tags` / invalid `categoryId` · `404` not found.

### `DELETE /api/snippets/:id`
**200**
```json
{ "message": "Snippet deleted", "id": "..." }
```
Errors: `400` invalid id · `404` not found.

### `PATCH /api/snippets/:id/favorite`
Toggles the `favorite` flag.
**200** — `{ "snippet": { ...,  "favorite": true } }`.

### `PATCH /api/snippets/:id/copy`
Records a copy: increments `copyCount` and sets `lastUsedAt` to now. Call this when the user copies a snippet.
**200** — `{ "snippet": { ..., "copyCount": 1, "lastUsedAt": "..." } }`.

---

## Error format

All errors share a consistent shape:
```json
{ "message": "Human-readable description" }
```

| Status | Meaning                                   |
|--------|-------------------------------------------|
| 400    | Validation error / invalid id             |
| 401    | Missing, invalid, or expired token        |
| 404    | Resource not found (or not owned by user) |
| 409    | Conflict (duplicate email / category name)|
| 500    | Unexpected server error                   |
