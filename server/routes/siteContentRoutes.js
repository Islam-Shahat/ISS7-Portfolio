const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const SiteContent = require('../models/SiteContent');
const { protect } = require('../middleware/authMiddleware');

const isMongoReady = () => mongoose.connection.readyState === 1;

// @desc    Get all dynamic site content sections
// @route   GET /api/site-content
router.get('/', async (req, res) => {
  try {
    if (!isMongoReady()) {
      return res.json({ success: true, data: {}, source: 'unavailable' });
    }
    const docs = await SiteContent.find().lean();
    const mapped = {};
    docs.forEach((doc) => {
      mapped[doc.key] = doc.data;
    });
    res.json({ success: true, data: mapped, source: 'mongodb' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Upsert a site content section by key
// @route   PUT /api/site-content/:key
router.put('/:key', protect, async (req, res) => {
  try {
    if (!isMongoReady()) {
      return res.status(503).json({ success: false, message: 'Database not connected' });
    }
    const { key } = req.params;
    const updated = await SiteContent.findOneAndUpdate(
      { key },
      { key, data: req.body.data ?? req.body },
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
