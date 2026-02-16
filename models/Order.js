const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    default: () => 'ORD-' + Date.now()
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reel'
  },
  packageType: {
    type: String,
    enum: ['basic', 'standard', 'premium', 'custom'],
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  uploadedPhotos: [String],
  uploadedVideos: [String],
  referenceFile: String,
  budget: Number,
  status: {
    type: String,
    enum: ['pending', 'working', 'completed', 'cancelled'],
    default: 'pending'
  },
  deliveryDate: Date,
  notes: String,
  revision: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);
