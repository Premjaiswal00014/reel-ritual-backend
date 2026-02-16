const Feedback = require('../models/Feedback');

// @route   GET /api/feedback
// @desc    Get feedback (owner gets all, client gets own)
// @access  Private
exports.getFeedback = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'client') {
      query.client = req.user.id;
    }

    const feedback = await Feedback.find(query)
      .populate('client', 'name email')
      .populate('order', 'orderNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      data: feedback
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/feedback
// @desc    Create new feedback
// @access  Private
exports.createFeedback = async (req, res) => {
  try {
    const { subject, message, category, rating, order } = req.body;

    if (!subject || !message || !category || !order) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const feedback = await Feedback.create({
      client: req.user.id,
      subject,
      message,
      category,
      rating: rating || 5,
      order
    });

    res.status(201).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/feedback/:id
// @desc    Update feedback status and add response (owner only)
// @access  Private
exports.updateFeedback = async (req, res) => {
  try {
    let feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    // Authorization - owner only
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { status, response } = req.body;

    if (status) feedback.status = status;
    if (response) {
      feedback.response = response;
      feedback.respondedAt = new Date();
      feedback.respondedBy = req.user.id;
    }

    feedback = await feedback.save();

    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback
// @access  Private
exports.deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback not found' });
    }

    // Authorization
    if (feedback.client.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Feedback.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
