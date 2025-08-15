const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');

// GET /api/departments - get all departments
router.get('/', protect, async (req, res, next) => {
  try {
    const Department = require('../models/Department');
    const departments = await Department.find();
    res.status(200).json({ status: 'success', data: { departments } });
  } catch (error) {
    next(error);
  }
});

module.exports = router; 