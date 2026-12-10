import mongoose from 'mongoose';
import Item from '../models/Item.js';

// Escape special regex characters so user input cannot break or slow down RegExp
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all items with search, filters, sorting, and pagination
// @route   GET /api/items
// @access  Public
export const getItems = async (req, res, next) => {
  try {
    const { search, type, category, location, status, sort, page, limit } = req.query;

    const query = {};

    // Filter by type: lost / found
    if (type && type !== 'all') {
      query.type = type.toLowerCase();
    }

    // Filter by status: open / resolved
    if (status && status !== 'all') {
      query.status = status.toLowerCase();
    }

    // Filter by category
    if (category && category !== 'all' && category !== 'All Categories') {
      query.category = category;
    }

    // Filter by location
    if (location && location.trim()) {
      query.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
    }

    // Search query across title, description, location, or category
    if (search && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
        { category: searchRegex }
      ];
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    }

    // Pagination (defaults to page 1, limit 12; capped at 50)
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (parsedPage - 1) * parsedLimit;

    const [items, total] = await Promise.all([
      Item.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(parsedLimit)
        .populate('user', 'name email'),
      Item.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit) || 1,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single item report by ID
// @route   GET /api/items/:id
// @access  Public
export const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error('Invalid item report ID format.');
    }

    const item = await Item.findById(id).populate('user', 'name email');

    if (!item) {
      res.status(404);
      throw new Error(`Report with ID ${id} not found.`);
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new lost or found report
// @route   POST /api/items
// @access  Public
export const createItem = async (req, res, next) => {
  try {
    const {
      title,
      type,
      description,
      category,
      location,
      date,
      contact,
      imageUrl,
      status
    } = req.body;

    // Validate required fields
    if (!title || !type || !description || !location || !contact) {
      res.status(400);
      throw new Error('Please fill in all required fields (title, type, description, location, mobile number).');
    }

    if (/@/.test(contact)) {
      res.status(400);
      throw new Error('Only mobile number is allowed in contact information.');
    }

    const contactDigits = contact.replace(/\D/g, '');
    if (contactDigits.length < 10 || contactDigits.length > 15) {
      res.status(400);
      throw new Error('Please provide a valid mobile number (10–15 digits).');
    }

    const newItem = await Item.create({
      title: title.trim(),
      type: type.toLowerCase(),
      description: description.trim(),
      category: category || 'Other',
      location: location.trim(),
      date: date ? new Date(date) : Date.now(),
      contact: contact.trim(),
      imageUrl: imageUrl ? imageUrl.trim() : '',
      user: req.user._id,
      status: status || 'open'
    });

    res.status(201).json({
      success: true,
      message: 'Item report created successfully',
      data: newItem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing item report (Edit details or mark resolved)
// @route   PATCH /api/items/:id
// @access  Private (Only the publisher can update)
export const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error('Invalid item report ID format.');
    }

    const existingItem = await Item.findById(id);
    if (!existingItem) {
      res.status(404);
      throw new Error(`Report with ID ${id} not found.`);
    }

    // Strict check: Only the publisher can update or mark as resolved
    const ownerId = existingItem.user?._id ? existingItem.user._id.toString() : existingItem.user?.toString();
    if (!ownerId || ownerId !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Access Denied: Only the user who published this item can edit details or mark it as resolved.');
    }

    // Allowed updates
    const allowedFields = [
      'title',
      'type',
      'description',
      'category',
      'location',
      'date',
      'contact',
      'imageUrl',
      'status'
    ];

    if (req.body.contact !== undefined) {
      if (/@/.test(req.body.contact)) {
        res.status(400);
        throw new Error('Only mobile number is allowed in contact information');
      }
      const contactDigits = req.body.contact.replace(/\D/g, '');
      if (contactDigits.length < 10 || contactDigits.length > 15) {
        res.status(400);
        throw new Error('Please provide a valid mobile number (10–15 digits).');
      }
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        existingItem[field] = req.body[field];
      }
    });

    const updatedItem = await existingItem.save();

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: updatedItem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an existing item report
// @route   DELETE /api/items/:id
// @access  Private (Only the publisher can delete)
export const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404);
      throw new Error('Invalid item report ID format.');
    }

    const item = await Item.findById(id);
    if (!item) {
      res.status(404);
      throw new Error(`Report with ID ${id} not found.`);
    }

    // Strict check: Only the publisher can delete
    const ownerId = item.user?._id ? item.user._id.toString() : item.user?.toString();
    if (!ownerId || ownerId !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Access Denied: Only the user who published this item can delete it.');
    }

    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: `Report "${item.title}" successfully deleted.`
    });
  } catch (error) {
    next(error);
  }
};
