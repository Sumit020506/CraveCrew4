const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const Kitchen = require('../models/Kitchen');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all menu items for a kitchen
router.get('/kitchen/:kitchenId', async (req, res) => {
  try {
    const menuItems = await MenuItem.find({
      kitchen: req.params.kitchenId,
      isAvailable: true
    }).sort({ category: 1, name: 1 });

    res.json(menuItems);
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create menu item (Chef only)
router.post('/', protect, authorize('chef'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('category').notEmpty().withMessage('Category is required'),
  body('kitchen').notEmpty().withMessage('Kitchen is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Verify the chef owns the kitchen
    const kitchen = await Kitchen.findById(req.body.kitchen);
    if (!kitchen) {
      return res.status(404).json({ message: 'Kitchen not found' });
    }

    if (kitchen.chef.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add items to this kitchen' });
    }

    const menuItem = await MenuItem.create(req.body);
    res.status(201).json(menuItem);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update menu item
router.put('/:id', protect, authorize('chef'), async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('kitchen');
    
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Verify the chef owns the kitchen
    if (menuItem.kitchen.chef.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this menu item' });
    }

    const updatedMenuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedMenuItem);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete menu item
router.delete('/:id', protect, authorize('chef'), async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('kitchen');
    
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Verify the chef owns the kitchen
    if (menuItem.kitchen.chef.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this menu item' });
    }

    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;