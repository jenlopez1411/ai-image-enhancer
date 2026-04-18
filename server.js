// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { enhanceImage } = require('./enhancer');

const app = express();
const PORT = 3004;

// Serve the frontend files from the "public" folder
app.use(express.static('public'));
app.use(express.json());

// Serve enhanced images so the browser can display them
app.use('/outputs', express.static('outputs'));

// Configure multer — this handles image uploads
// It saves uploaded files to the "uploads" folder
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  }
});

// Main route — handles the image upload and enhancement
app.post('/enhance', upload.single('image'), async (req, res) => {
  try {
    const inputPath = req.file.path;
    const outputPath = path.join('outputs', req.file.filename);

    console.log('Image received:', req.file.filename);
    console.log('Sending to Claude for analysis...');

    // Call our enhancer (we'll build this next)
    const result = await enhanceImage(inputPath, outputPath);

    console.log('Enhancement complete!');

    res.json({
      success: true,
      originalName: req.file.originalname,
      outputImage: '/outputs/' + req.file.filename,
      analysis: result.analysis,
      enhancements: result.enhancements
    });

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
