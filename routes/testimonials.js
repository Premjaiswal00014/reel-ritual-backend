const express = require('express');
const router = express.Router();
const { 
  getTestimonials, 
  getAllTestimonials, 
  createTestimonial, 
  updateTestimonial, 
  deleteTestimonial 
} = require('../controllers/testimonialController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getTestimonials);
router.get('/admin/all', protect, authorize('owner'), getAllTestimonials);
router.post('/', protect, createTestimonial);
router.put('/:id', protect, updateTestimonial);
router.delete('/:id', protect, deleteTestimonial);

module.exports = router;
