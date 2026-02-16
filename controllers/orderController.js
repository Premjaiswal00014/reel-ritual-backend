const Order = require('../models/Order');
const fs = require('fs');
const path = require('path');

// @route   GET /api/orders
// @desc    Get orders (owner gets all, client gets own)
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    let query = {};

    // If client, only show their orders
    if (req.user.role === 'client') {
      query.client = req.user.id;
    }

    const orders = await Order.find(query)
      .populate('client', 'name email phone')
      .populate('reel', 'title thumbnail')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('client', 'name email phone')
      .populate('reel', 'title thumbnail');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (order.client._id.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { packageType, description, budget, deliveryDate } = req.body;

    if (!packageType || !description) {
      return res.status(400).json({ success: false, message: 'Please provide required fields' });
    }

    const orderData = {
      client: req.user.id,
      packageType,
      description,
      budget: budget || 0,
      deliveryDate: deliveryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };

    // Handle reference file upload
    if (req.files && req.files.reference) {
      const filePath = req.files.reference[0].path.replace(/\\/g, '/');
      const uploadsIndex = filePath.indexOf('uploads/');
      const relativePath = uploadsIndex !== -1 ? filePath.substring(uploadsIndex) : filePath;
      orderData.referenceFile = relativePath;
    }

    // Handle photos upload
    if (req.files && req.files.photos) {
      orderData.uploadedPhotos = req.files.photos.map(file => {
        const filePath = file.path.replace(/\\/g, '/');
        const uploadsIndex = filePath.indexOf('uploads/');
        return uploadsIndex !== -1 ? filePath.substring(uploadsIndex) : filePath;
      });
    }

    // Handle videos upload
    if (req.files && req.files.videos) {
      orderData.uploadedVideos = req.files.videos.map(file => {
        const filePath = file.path.replace(/\\/g, '/');
        const uploadsIndex = filePath.indexOf('uploads/');
        return uploadsIndex !== -1 ? filePath.substring(uploadsIndex) : filePath;
      });
    }

    const order = await Order.create(orderData);

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/orders/:id
// @desc    Update order (owner can update status, client can update request)
// @access  Private
exports.updateOrder = async (req, res) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (order.client.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this order' });
    }

    const { status, notes, deliveryDate, description } = req.body;

    // Owner can update status and notes
    if (req.user.role === 'owner') {
      if (status) order.status = status;
      if (notes) order.notes = notes;
    }

    // Client can update description and delivery date
    if (req.user.role === 'client') {
      if (description) order.description = description;
      if (deliveryDate) order.deliveryDate = deliveryDate;
    }

    order = await order.save();

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/orders/:id
// @desc    Delete order
// @access  Private
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (order.client.toString() !== req.user.id && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this order' });
    }

    // Delete reference file if exists
    if (order.referenceFile && fs.existsSync(order.referenceFile)) {
      fs.unlinkSync(order.referenceFile);
    }

    await Order.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/orders/download/*
// @desc    Download file from order
// @access  Private
exports.downloadOrderFile = async (req, res) => {
  try {
    let filePath = decodeURIComponent(req.params[0]);
    
    // If file path is absolute (e.g., C:/reels/backend/uploads/...), extract relative path
    if (filePath.includes('uploads/')) {
      const uploadsIndex = filePath.indexOf('uploads/');
      filePath = filePath.substring(uploadsIndex);
    }
    
    // Sanitize path to prevent directory traversal attacks
    if (filePath.includes('..')) {
      return res.status(400).json({ success: false, message: 'Invalid file path' });
    }

    // Construct full file path
    const fullPath = path.join(__dirname, '../' + filePath);

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    // Send file
    res.download(fullPath);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
