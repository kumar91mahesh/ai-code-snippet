import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Snippet from '../models/Snippet.js';

/**
 * POST /api/categories
 * Body: { name, color? }
 */
export const createCategory = async (req, res, next) => {
  try {
    const { name, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const category = await Category.create({
      name: name.trim(),
      ...(color ? { color } : {}),
      userId: req.user._id,
    });

    return res.status(201).json({ category });
  } catch (err) {
    // Duplicate (userId + name) unique index
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A category with this name already exists' });
    }
    next(err);
  }
};

/**
 * GET /api/categories
 * Returns all categories for the current user (newest first).
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ count: categories.length, categories });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/categories/:id
 * Body: { name?, color? }
 */
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid category id' });
    }

    const updates = {};
    if (req.body.name !== undefined) {
      if (!req.body.name.trim()) {
        return res.status(400).json({ message: 'Category name cannot be empty' });
      }
      updates.name = req.body.name.trim();
    }
    if (req.body.color !== undefined) updates.color = req.body.color;

    const category = await Category.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    return res.status(200).json({ category });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A category with this name already exists' });
    }
    next(err);
  }
};

/**
 * DELETE /api/categories/:id
 * Detaches the category from its snippets (sets categoryId = null), then deletes it.
 */
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid category id' });
    }

    const category = await Category.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Keep snippets, just uncategorize them.
    await Snippet.updateMany(
      { userId: req.user._id, categoryId: id },
      { $set: { categoryId: null } }
    );

    return res.status(200).json({ message: 'Category deleted', id });
  } catch (err) {
    next(err);
  }
};
