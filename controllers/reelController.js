const Reel = require('../models/Reel');
const fs = require('fs');
const path = require('path');

// @route   GET /api/reels
// @desc    Get all reels with search and filter
// @access  Public
exports.getAllReels = async (req, res) => {
  try {
    const { search, category, featured } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    const reels = await Reel.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reels.length,
      data: reels
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/reels/:id
// @desc    Get single reel
// @access  Public
exports.getReel = async (req, res) => {
  try {
    const reel = await Reel.findById(req.params.id).populate('owner', 'name email');
    
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    // Increment views
    reel.views += 1;
    await reel.save();

    res.status(200).json({
      success: true,
      data: reel
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/reels
// @desc    Create new reel (owner only)
// @access  Private
exports.createReel = async (req, res) => {
  try {
    const { title, description, category, duration } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Please provide title and description' });
    }

    if (!req.files || !req.files.video || !req.files.thumbnail) {
      return res.status(400).json({ success: false, message: 'Please upload both video and thumbnail' });
    }

    const reel = await Reel.create({
      title,
      description,
      category: category || 'promotional',
      duration: duration || 0,
      videoPath: req.files.video[0].path.replace(/\\/g, '/'),
      thumbnailPath: req.files.thumbnail[0].path.replace(/\\/g, '/'),
      owner: req.user.id
    });

    res.status(201).json({
      success: true,
      data: reel
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/reels/:id
// @desc    Update reel (owner only)
// @access  Private
exports.updateReel = async (req, res) => {
  try {
    let reel = await Reel.findById(req.params.id);

    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    // Check if user is owner
    if (reel.owner.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this reel' });
    }

    const { title, description, category, isFeatured, duration } = req.body;

    if (title) reel.title = title;
    if (description) reel.description = description;
    if (category) reel.category = category;
    if (typeof isFeatured !== 'undefined') reel.isFeatured = isFeatured;
    if (duration) reel.duration = duration;

    // Handle file uploads
    if (req.files) {
      if (req.files.video) {
        // Delete old video
        if (reel.videoPath && fs.existsSync(reel.videoPath)) {
          fs.unlinkSync(reel.videoPath);
        }
        reel.videoPath = req.files.video[0].path.replace(/\\/g, '/');
      }

      if (req.files.thumbnail) {
        // Delete old thumbnail
        if (reel.thumbnailPath && fs.existsSync(reel.thumbnailPath)) {
          fs.unlinkSync(reel.thumbnailPath);
        }
        reel.thumbnailPath = req.files.thumbnail[0].path.replace(/\\/g, '/');
      }
    }

    reel = await reel.save();

    res.status(200).json({
      success: true,
      data: reel
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/reels/:id
// @desc    Delete reel (owner only)
// @access  Private
exports.deleteReel = async (req, res) => {
  try {
    const reel = await Reel.findById(req.params.id);

    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    // Check if user is owner
    if (reel.owner.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this reel' });
    }

    // Delete files
    if (reel.videoPath && fs.existsSync(reel.videoPath)) {
      fs.unlinkSync(reel.videoPath);
    }
    if (reel.thumbnailPath && fs.existsSync(reel.thumbnailPath)) {
      fs.unlinkSync(reel.thumbnailPath);
    }

    await Reel.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Reel deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
