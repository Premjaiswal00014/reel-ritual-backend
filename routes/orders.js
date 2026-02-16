const express = require('express');
const router = express.Router();
const { 
  getOrders, 
  getOrder, 
  createOrder, 
  updateOrder, 
  deleteOrder,
  downloadOrderFile
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', protect, getOrders);
router.get('/download/*', downloadOrderFile);
router.get('/:id', protect, getOrder);
router.post('/', protect, upload.fields([
  { name: 'reference', maxCount: 1 },
  { name: 'photos', maxCount: 10 },
  { name: 'videos', maxCount: 10 }
]), createOrder);
router.put('/:id', protect, upload.fields([
  { name: 'reference', maxCount: 1 }
]), updateOrder);
router.delete('/:id', protect, deleteOrder);

module.exports = router;
