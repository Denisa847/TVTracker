import express from 'express'

import{
    getAllItems,
     getAllItemsNoPagination,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
    filterItems,
} from '../controllers/watchItemsController.js'

import {
  authenticateToken,
  authorizePermission,
} from '../middleware/authMiddleware.js'

const router=express.Router();

router.get('/', authenticateToken, authorizePermission('read'),getAllItems);
router.get('/all',authenticateToken, authorizePermission('read'), getAllItemsNoPagination);
router.get('/filter/search',authenticateToken, authorizePermission('read'), filterItems);
router.get('/:id',authenticateToken, authorizePermission('read'),  getItemById);

router.post('/', authenticateToken, authorizePermission('create'),createItem);
router.put('/:id', authenticateToken, authorizePermission('update'), updateItem);
router.delete('/:id', authenticateToken, authorizePermission('delete'), deleteItem);

export default router