const express = require('express');
const { body, validationResult } = require('express-validator');
const Kitchen = require('../models/Kitchen');
const MenuItem = require('../models/MenuItem');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all kitchens
router.get('/', async (req, res) => {
  try {
    const { cuisine, city, rating } = req.query;
    let filter = { isActive: true };

    if (cuisine) filter.cuisineType = new RegExp(cuisine, 'i');
    if (city) filter['address.city'] = new RegExp(city, 'i');
    if (rating) filter.rating = { $gte: parseFloat(rating) };

    const kitchens = await Kitchen.find(filter)
      .populate('chef', 'name email phone')
      .sort({ rating: -1, createdAt: -1 });

    res.json(kitchens);
  } catch (error) {
    console.error('Get kitchens error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single kitchen
router.get('/:id', async (req, res) => {
  try {
    const kitchen = await Kitchen.findById(req.params.id)
      .populate('chef', 'name email phone');

    if (!kitchen) {
      return res.status(404).json({ message: 'Kitchen not found' });
    }

    res.json(kitchen);
  } catch (error) {
    console.error('Get kitchen error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create kitchen (Chef only)
router.post('/', protect, authorize('chef'), [
  body('name').notEmpty().withMessage('Kitchen name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('cuisineType').notEmpty().withMessage('Cuisine type is required'),
  body('address.city').notEmpty().withMessage('City is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const kitchenData = {
      ...req.body,
      chef: req.user._id
    };

    const kitchen = await Kitchen.create(kitchenData);
    await kitchen.populate('chef', 'name email phone');

    res.status(201).json(kitchen);
  } catch (error) {
    console.error('Create kitchen error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update kitchen
router.put('/:id', protect, authorize('chef'), async (req, res) => {
  try {
    let kitchen = await Kitchen.findById(req.params.id);

    if (!kitchen) {
      return res.status(404).json({ message: 'Kitchen not found' });
    }

    // Check if the chef owns this kitchen
    if (kitchen.chef.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this kitchen' });
    }

    kitchen = await Kitchen.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('chef', 'name email phone');

    res.json(kitchen);
  } catch (error) {
    console.error('Update kitchen error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get kitchen menu items
router.get('/:id/menu', async (req, res) => {
  try {
    const menuItems = await MenuItem.find({
      kitchen: req.params.id,
      isAvailable: true
    }).sort({ category: 1, name: 1 });

    res.json(menuItems);
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;