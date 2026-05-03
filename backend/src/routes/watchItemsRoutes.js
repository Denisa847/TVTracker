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


const router=express.Router();

router.get('/', getAllItems);
router.get('/all', getAllItemsNoPagination);
router.get('/filter/search', filterItems);
router.get('/:id', getItemById);
router.post('/',createItem);
router.put('/:id', updateItem);
router.delete('/:id',deleteItem);

export default router