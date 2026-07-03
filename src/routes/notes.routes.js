import { Router } from 'express';
import {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote,
  searchNotes,
  togglePin,
  toggleArchive,
} from '../controllers/notes.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import {
  createNoteValidator,
  updateNoteValidator,
  paginationValidator,
  searchValidator,
  mongoIdValidator,
} from '../validators/notes.validator.js';

const router = Router();

// All notes routes require authentication
router.use(protect);

// /search must come before /:id so Express does not treat "search" as an ID
router.get('/search', searchValidator, validate, searchNotes);

router.get('/', paginationValidator, validate, getAllNotes);
router.post('/', createNoteValidator, validate, createNote);

router.get('/:id', mongoIdValidator, validate, getNoteById);
router.put('/:id', mongoIdValidator, updateNoteValidator, validate, updateNote);
router.delete('/:id', mongoIdValidator, validate, deleteNote);

router.patch('/:id/pin', mongoIdValidator, validate, togglePin);
router.patch('/:id/archive', mongoIdValidator, validate, toggleArchive);

export default router;
