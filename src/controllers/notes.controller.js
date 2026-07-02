import Note from '../models/note.model.js';
import { sendSuccess } from '../utils/response.util.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

/**
 * Fetches a note by ID and verifies that the requesting user is the owner.
 * Centralising this logic avoids repeating the ownership check in every handler.
 */
const findOwnedNote = async (noteId, userId) => {
  const note = await Note.findById(noteId);
  if (!note) {
    throw new ApiError(404, 'Note not found');
  }
  // ObjectId comparison requires .toString() since they are objects, not primitives
  if (note.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'You are not authorized to access this note');
  }
  return note;
};

// POST /api/v1/notes
export const createNote = asyncHandler(async (req, res) => {
  const { title, content, tags, isPinned, isArchived } = req.body;

  const note = await Note.create({
    title,
    content,
    owner: req.user._id,
    tags: tags ?? [],
    isPinned: isPinned ?? false,
    isArchived: isArchived ?? false,
  });

  return sendSuccess(res, 201, 'Note created successfully', { note });
});

// GET /api/v1/notes
export const getAllNotes = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    sort = '-createdAt',
    isPinned,
    isArchived,
    tags,
  } = req.query;

  const filter = { owner: req.user._id };

  // Apply optional filters
  if (isPinned !== undefined) {
    filter.isPinned = isPinned === 'true';
  }
  // Default behaviour: show only non-archived notes unless explicitly requested
  filter.isArchived = isArchived === 'true';

  if (tags) {
    const tagList = tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (tagList.length > 0) {
      filter.tags = { $in: tagList };
    }
  }

  // Convert "-field" shorthand to a Mongoose sort object { field: -1 }
  const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
  const sortOrder = sort.startsWith('-') ? -1 : 1;
  const sortObj = { [sortField]: sortOrder };

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  // Run both queries in parallel for performance
  const [notes, totalNotes] = await Promise.all([
    Note.find(filter).sort(sortObj).skip(skip).limit(limitNum),
    Note.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalNotes / limitNum);

  return sendSuccess(res, 200, 'Notes fetched successfully', {
    notes,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalNotes,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// GET /api/v1/notes/search
export const searchNotes = asyncHandler(async (req, res) => {
  const { q, page = 1, limit = 10 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  // Escape regex special characters to prevent ReDoS attacks
  const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const searchRegex = new RegExp(escapedQuery, 'i');
  const filter = {
    owner: req.user._id,
    $or: [
      { title: searchRegex },
      { content: searchRegex },
      { tags: searchRegex },
    ],
  };

  const [notes, totalNotes] = await Promise.all([
    Note.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Note.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalNotes / limitNum);

  return sendSuccess(res, 200, 'Search results fetched successfully', {
    query: q,
    notes,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalNotes,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// GET /api/v1/notes/:id
export const getNoteById = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Note fetched successfully', { note });
});

// PUT /api/v1/notes/:id
export const updateNote = asyncHandler(async (req, res) => {
  // Verify ownership before updating
  await findOwnedNote(req.params.id, req.user._id);

  // Build the update object from only the fields present in the request body
  const allowedFields = ['title', 'content', 'tags', 'isPinned', 'isArchived'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid fields provided for update');
  }

  const note = await Note.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, 'Note updated successfully', { note });
});

// DELETE /api/v1/notes/:id
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req.params.id, req.user._id);
  await note.deleteOne();
  return sendSuccess(res, 200, 'Note deleted successfully');
});

// PATCH /api/v1/notes/:id/pin
export const togglePin = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req.params.id, req.user._id);
  note.isPinned = !note.isPinned;
  await note.save();

  const action = note.isPinned ? 'pinned' : 'unpinned';
  return sendSuccess(res, 200, `Note ${action} successfully`, { note });
});

// PATCH /api/v1/notes/:id/archive
export const toggleArchive = asyncHandler(async (req, res) => {
  const note = await findOwnedNote(req.params.id, req.user._id);
  note.isArchived = !note.isArchived;
  await note.save();

  const action = note.isArchived ? 'archived' : 'unarchived';
  return sendSuccess(res, 200, `Note ${action} successfully`, { note });
});
