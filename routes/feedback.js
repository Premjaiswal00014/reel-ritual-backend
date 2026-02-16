const express = require('express');
const router = express.Router();
const { 
  getFeedback, 
  createFeedback, 
  updateFeedback, 
  deleteFeedback 
} = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getFeedback);
router.post('/', protect, createFeedback);
router.put('/:id', protect, authorize('owner'), updateFeedback);
router.delete('/:id', protect, deleteFeedback);

module.exports = router;
