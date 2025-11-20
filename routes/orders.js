const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Create new order
router.post('/', protect, [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('deliveryAddress').isObject().withMessage('Delivery address is required'),
  body('paymentMethod').isIn(['card', 'cash', 'digital-wallet']).withMessage('Valid payment method is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { items, deliveryAddress, paymentMethod, specialInstructions } = req.body;

    // Calculate total amount and verify items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ message: `Item ${item.menuItem} not available` });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItem: item.menuItem,
        quantity: item.quantity,
        price: menuItem.price,
        customization: item.customization || []
      });
    }

    const order = await Order.create({
      user: req.user._id,
      kitchen: items[0].kitchenId, // Assuming all items from same kitchen
      items: orderItems,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      specialInstructions,
      estimatedDelivery: new Date(Date.now() + 45 * 60000) // 45 minutes from now
    });

    await order.populate('user', 'name email phone');
    await order.populate('kitchen', 'name');
    await order.populate('items.menuItem', 'name description');

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user orders
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('kitchen', 'name')
      .populate('items.menuItem', 'name price')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get chef's kitchen orders
router.get('/chef/orders', protect, authorize('chef'), async (req, res) => {
  try {
    // This would require additional logic to get kitchens owned by chef
    const orders = await Order.find()
      .populate('kitchen', 'name chef')
      .populate('items.menuItem', 'name price')
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });

    // Filter orders for chef's kitchens
    const chefOrders = orders.filter(order => 
      order.kitchen.chef.toString() === req.user._id.toString()
    );

    res.json(chefOrders);
  } catch (error) {
    console.error('Get chef orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status
router.put('/:id/status', protect, authorize('chef'), [
  body('status').isIn(['pending', 'confirmed', 'preparing', 'ready', 'out-for-delivery', 'delivered', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
      .populate('user', 'name phone')
      .populate('kitchen', 'name')
      .populate('items.menuItem', 'name');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;