# Data Model

## Relationships

```
User (1) ──< (many) Category     Category.userId   → User
User (1) ──< (many) Snippet      Snippet.userId    → User
Category (1) ──< (many) Snippet  Snippet.categoryId → Category (nullable)
```

Everything is scoped per user. A snippet may be uncategorized (`categoryId: null`).

## Collections

### User
| Field        | Type   | Notes                                  |
|--------------|--------|----------------------------------------|
| name         | String | required                               |
| email        | String | required, unique, lowercase            |
| passwordHash | String | bcrypt hash, `select: false`           |
| timestamps   | —      | `createdAt`, `updatedAt`               |

### Category
| Field      | Type     | Notes                            |
|------------|----------|----------------------------------|
| name       | String   | required                         |
| color      | String   | optional UI accent (default set) |
| userId     | ObjectId | ref User, required               |
| timestamps | —        | `createdAt`, `updatedAt`         |

### Snippet
| Field       | Type      | Notes                                   |
|-------------|-----------|-----------------------------------------|
| title       | String    | required                                |
| language    | String    | lowercased, default `plaintext`         |
| code        | String    | required                                |
| description | String    | default `''`                            |
| tags        | [String]  | trimmed + lowercased on save            |
| favorite    | Boolean   | default `false`                         |
| copyCount   | Number    | default `0`                             |
| lastUsedAt  | Date      | default `null`                          |
| categoryId  | ObjectId  | ref Category, nullable                  |
| userId      | ObjectId  | ref User, required                      |
| timestamps  | —         | `createdAt`, `updatedAt`                |

## Indexes

| Collection | Index | Purpose |
|------------|-------|---------|
| Snippet | `{ userId: 1, createdAt: -1 }` | Default list, newest first |
| Snippet | `{ userId: 1, language: 1 }` | Filter by language |
| Snippet | `{ userId: 1, categoryId: 1 }` | Filter by category |
| Snippet | `{ userId: 1, favorite: 1 }` | Favorites-only view |
| Snippet | `{ userId: 1, tags: 1 }` | Filter by tag (multikey) |
| Snippet | text on `title`/`description`/`tags` | Full-text search (weights 5/1/3) |
| Category | `{ userId: 1, name: 1 }` unique | No duplicate category names per user |

**Note:** MongoDB allows only one `$text` index per collection. `$text` matches whole
words (not substrings). For search-as-you-type, regex (`$regex` + `$options: 'i'`) gives
partial matching at small scale.
