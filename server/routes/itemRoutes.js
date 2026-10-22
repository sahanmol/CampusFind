import express from 'express';
import {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
} from '../controllers/itemController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public: View listings
// Protected: Create report (must be logged in)
router.route('/')
  .get(getItems)
  .post(protect, createItem);

// Public: View single item
// Protected: Only the item creator can update (edit/mark resolved) or delete
router.route('/:id')
  .get(getItemById)
  .patch(protect, updateItem)
  .delete(protect, deleteItem);

export default router;
