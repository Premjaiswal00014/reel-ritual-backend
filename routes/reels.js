const express = require('express');
const router = express.Router();
const { 
  getAllReels, 
  getReel, 
  createReel, 
  updateReel, 
  deleteReel 
} = require('../controllers/reelController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getAllReels);
router.get('/:id', getReel);
router.post('/', protect, authorize('owner'), upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), createReel);
router.put('/:id', protect, authorize('owner'), upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), updateReel);
router.delete('/:id', protect, authorize('owner'), deleteReel);

module.exports = router;
