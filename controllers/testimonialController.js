const Testimonial = require('../models/Testimonial');

// @route   GET /api/testimonials
// @desc    Get all published testimonials
// @access  Public
exports.getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ isPublished: true })
      .populate('client', 'name profileImage')
      .populate('reel', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/testimonials/admin (for owner)
// @desc    Get all testimonials
// @access  Private (Owner only)
exports.getAllTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find()
      .populate('client', 'name email')
      .populate('reel', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/testimonials
// @desc    Create new testimonial
// @access  Private
exports.createTestimonial = async (req, res) => {
  try {
    const { title, comment, rating, order } = req.body;

    if (!title || !comment || !rating) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const testimonial = await Testimonial.create({
      client: req.user.id,
      title,
      comment,
      rating,
      order: order || null,
      isVerified: true
    });

    res.status(201).json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/testimonials/:id
// @desc    Update testimonial (owner can publish)
// @access  Private
exports.updateTestimonial = async (req, res) => {
  try {
    let testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    // Authorization
    if (testimonial.client.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { isPublished, rating, title, comment } = req.body;

    if (req.user.role === 'owner' && typeof isPublished !== 'undefined') {
      testimonial.isPublished = isPublished;
    }

    if (testimonial.client.toString() === req.user.id) {
      if (title) testimonial.title = title;
      if (comment) testimonial.comment = comment;
      if (rating) testimonial.rating = rating;
    }

    testimonial = await testimonial.save();

    res.status(200).json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/testimonials/:id
// @desc    Delete testimonial
// @access  Private
exports.deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    // Authorization
    if (testimonial.client.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Testimonial.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Testimonial deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
