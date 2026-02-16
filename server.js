require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// CORS Configuration - Allow multiple origins for development and production
const allowedOrigins = [
  'http://localhost:3000',           // Local development
  //'http://localhost:5000',           // For testing
  'http://127.0.0.1:3000',          // Alternative localhost
  'https://reel-ritual.netlify.app',
  // Production domain
  //process.env.CORS_ORIGIN           // Production domain from environment
].filter(Boolean); // Remove undefined values

//const corsOptions = {
  //origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    //if (!origin || allowedOrigins.includes(origin)) {
    //if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      //callback(null, true);
    //} else if (process.env.NODE_ENV === 'development') {
      // In development, allow all origins
      //callback(null, true);
    //} else {
      //callback(new Error('Not allowed by CORS'));
    //}
  //},
  //credentials: true,
  //methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  //allowedHeaders: ['Content-Type', 'Authorization']
//};
const corsOptions = {
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("❌ Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
};

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));


// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to Database
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("MongoDB connection error:", err));

const _dirnaame =path.resolve();


// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/reels', require('./routes/reels'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/feedback', require('./routes/feedback'));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

app.get("/", (req, res) => {
  res.send("Backend is Running Successfully 🚀");
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`\nError: Port ${PORT} is already in use.`);
    console.error('Either stop the process using that port or set a different PORT in your environment.');
    // Exit with non-zero code so process managers know it failed
    process.exit(1);
  }
  console.error('Server error:', err);
  process.exit(1);
});
