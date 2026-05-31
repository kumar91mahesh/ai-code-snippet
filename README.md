# AI Code Snippet Vault

A private, login-based app to **create, edit, delete, search, favorite, and copy** code snippets — organized by category and tags.

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Backend  | Node.js, Express |
| Database | MongoDB Atlas + Mongoose |
| Auth     | JWT (Bearer token) |
| Deploy   | Frontend → Vercel · Backend → Render |

## Project Structure

```
ai-code-snippet/
├── server/          # Express + MongoDB API
│   ├── src/
│   │   ├── config/      # DB connection
│   │   ├── models/      # User, Category, Snippet
│   │   ├── controllers/ # Route handlers
│   │   ├── middleware/  # Auth (JWT)
│   │   ├── routes/      # API routes
│   │   ├── utils/       # Helpers (token)
│   │   └── app.js       # Express app
│   └── server.js        # Entry point
├── client/          # Next.js frontend (coming next)
└── docs/            # Design notes & API reference
```

## Getting Started (Backend)

```bash
cd server
npm install
cp .env.example .env   # fill in MONGO_URI + JWT_SECRET
npm run dev            # starts on http://localhost:5000
```

### Environment variables (`server/.env`)

| Var              | Description                          |
|------------------|--------------------------------------|
| `PORT`           | Server port (default 5000)           |
| `MONGO_URI`      | MongoDB Atlas connection string      |
| `JWT_SECRET`     | Secret used to sign JWTs             |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`)           |
| `CLIENT_URL`     | Allowed CORS origin (frontend URL)   |

## API Overview

| Method | Endpoint            | Auth | Description              |
|--------|---------------------|------|--------------------------|
| GET    | `/api/health`       | –    | Health check             |
| POST   | `/api/auth/signup`  | –    | Register a new user      |
| POST   | `/api/auth/login`   | –    | Log in, returns JWT      |
| GET    | `/api/auth/me`      | ✅   | Current user             |

> Snippet & Category CRUD routes — coming next.

See [`docs/`](./docs) for detailed design notes and the full API reference.
