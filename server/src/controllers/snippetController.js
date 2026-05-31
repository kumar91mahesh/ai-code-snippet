import mongoose from 'mongoose';
import Snippet from '../models/Snippet.js';
import Category from '../models/Category.js';

/** Escape user input before using it in a RegExp. */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Ensure a categoryId (if provided) is valid and owned by the user.
 * Returns { ok: true, value } or { ok: false, message }.
 * `null`/`''` clears the category.
 */
const resolveCategory = async (categoryId, userId) => {
  if (categoryId === undefined) return { ok: true, value: undefined };
  if (categoryId === null || categoryId === '') return { ok: true, value: null };
  if (!mongoose.isValidObjectId(categoryId)) {
    return { ok: false, message: 'Invalid categoryId' };
  }
  const exists = await Category.exists({ _id: categoryId, userId });
  if (!exists) return { ok: false, message: 'Category not found' };
  return { ok: true, value: categoryId };
};

/**
 * POST /api/snippets
 * Body: { title, code, language?, description?, tags?, favorite?, categoryId? }
 */
export const createSnippet = async (req, res, next) => {
  try {
    const { title, code, language, description, notes, tags, favorite, categoryId } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Code is required' });
    }
    if (tags !== undefined && !Array.isArray(tags)) {
      return res.status(400).json({ message: 'tags must be an array of strings' });
    }

    const cat = await resolveCategory(categoryId, req.user._id);
    if (!cat.ok) return res.status(400).json({ message: cat.message });

    const snippet = await Snippet.create({
      title: title.trim(),
      code,
      language,
      description,
      notes,
      tags,
      favorite,
      categoryId: cat.value ?? null,
      userId: req.user._id,
    });

    return res.status(201).json({ snippet });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/snippets
 * Query: search, category, language, favorite, copied, sort, page, limit
 */
export const getSnippets = async (req, res, next) => {
  try {
    const { search, category, language, favorite, copied, sort, page = 1, limit = 50 } = req.query;

    const filter = { userId: req.user._id };

    // Only snippets that have been copied at least once (lastUsedAt is set on copy).
    if (copied === 'true') {
      filter.lastUsedAt = { $ne: null };
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { code: rx }];
    }

    if (category) {
      if (category === 'none' || category === 'null') {
        filter.categoryId = null;
      } else if (mongoose.isValidObjectId(category)) {
        filter.categoryId = category;
      } else {
        return res.status(400).json({ message: 'Invalid category filter' });
      }
    }

    if (language) filter.language = String(language).toLowerCase();

    if (favorite !== undefined) {
      filter.favorite = favorite === 'true' || favorite === true;
    }

    // Sort options
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      alpha: { title: 1 }, // alphabetical by title (A→Z)
      recent: { lastUsedAt: -1 }, // most recently used
      popular: { copyCount: -1 }, // most copied
    };
    const sortBy = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

    let query = Snippet.find(filter)
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('categoryId', 'name color');

    // Case-insensitive ordering for alphabetical sort.
    if (sort === 'alpha') {
      query = query.collation({ locale: 'en', strength: 2 });
    }

    const [snippets, total] = await Promise.all([query, Snippet.countDocuments(filter)]);

    return res.status(200).json({
      count: snippets.length,
      total,
      page: pageNum,
      limit: limitNum,
      snippets,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/snippets/:id
 */
export const getSnippet = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid snippet id' });
    }

    const snippet = await Snippet.findOne({ _id: id, userId: req.user._id }).populate(
      'categoryId',
      'name color'
    );
    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    return res.status(200).json({ snippet });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/snippets/:id
 * Body: any subset of { title, code, language, description, tags, favorite, categoryId }
 */
export const updateSnippet = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid snippet id' });
    }

    const updates = {};
    const { title, code, language, description, notes, tags, favorite, categoryId } = req.body;

    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ message: 'Title cannot be empty' });
      updates.title = title.trim();
    }
    if (code !== undefined) {
      if (!code.trim()) return res.status(400).json({ message: 'Code cannot be empty' });
      updates.code = code;
    }
    if (language !== undefined) updates.language = language;
    if (description !== undefined) updates.description = description;
    if (notes !== undefined) updates.notes = notes;
    if (favorite !== undefined) updates.favorite = Boolean(favorite);
    if (tags !== undefined) {
      if (!Array.isArray(tags)) {
        return res.status(400).json({ message: 'tags must be an array of strings' });
      }
      updates.tags = tags;
    }
    if (categoryId !== undefined) {
      const cat = await resolveCategory(categoryId, req.user._id);
      if (!cat.ok) return res.status(400).json({ message: cat.message });
      updates.categoryId = cat.value;
    }

    const snippet = await Snippet.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    ).populate('categoryId', 'name color');

    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    return res.status(200).json({ snippet });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/snippets/:id
 */
export const deleteSnippet = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid snippet id' });
    }

    const snippet = await Snippet.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    return res.status(200).json({ message: 'Snippet deleted', id });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/snippets/:id/favorite
 * Toggles the favorite flag.
 */
export const toggleFavorite = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid snippet id' });
    }

    const snippet = await Snippet.findOne({ _id: id, userId: req.user._id });
    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    snippet.favorite = !snippet.favorite;
    await snippet.save();
    return res.status(200).json({ snippet });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/snippets/:id/copy
 * Records a copy: increments copyCount and sets lastUsedAt.
 */
export const recordCopy = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid snippet id' });
    }

    const snippet = await Snippet.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $inc: { copyCount: 1 }, $set: { lastUsedAt: new Date() } },
      { new: true }
    );
    if (!snippet) {
      return res.status(404).json({ message: 'Snippet not found' });
    }
    return res.status(200).json({ snippet });
  } catch (err) {
    next(err);
  }
};
