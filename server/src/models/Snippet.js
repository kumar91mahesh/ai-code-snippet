import mongoose from 'mongoose';

const snippetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    language: {
      type: String,
      default: 'plaintext',
      lowercase: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
    },
    favorite: {
      type: Boolean,
      default: false,
    },
    copyCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// --- Indexes ---

// Primary access pattern: list/sort a user's snippets (newest first).
snippetSchema.index({ userId: 1, createdAt: -1 });

// Filter a user's snippets by language.
snippetSchema.index({ userId: 1, language: 1 });

// Filter a user's snippets by category.
snippetSchema.index({ userId: 1, categoryId: 1 });

// "Favorites only" view for a user.
snippetSchema.index({ userId: 1, favorite: 1 });

// Tag filtering (multikey index over the array).
snippetSchema.index({ userId: 1, tags: 1 });

// Full-text search across title, description, and tags.
// Weighted so title matches rank highest.
// `language_override` points the text index at a non-existent field so our own
// `language` field (e.g. "javascript") is treated as plain data, not a
// text-search stemming language.
snippetSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  {
    weights: { title: 5, tags: 3, description: 1 },
    name: 'snippet_text_search',
    language_override: 'textSearchLang',
  }
);

const Snippet = mongoose.model('Snippet', snippetSchema);

export default Snippet;
