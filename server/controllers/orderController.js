const Order = require('../models/Order');
const Notification = require('../models/Notification');
const Product = require('../models/Product');

// Pricing estimation utility based on spec choices
const calculateOrderCost = (product, specs, quantity) => {
  const basePrice = product.basePrice;
  let customAdditions = 0;

  // 1. Size adjustments
  if (specs.size) {
    if (specs.size.includes('Square') || specs.size.includes('A5') || specs.size.includes('Medium')) {
      customAdditions += 5.00;
    } else if (specs.size.includes('A2') || specs.size.includes('A1') || specs.size.includes('Large') || specs.size.includes('Wide')) {
      customAdditions += 15.00;
    }
  }

  // 2. Material adjustments
  if (specs.material) {
    if (specs.material.toLowerCase().includes('premium') || specs.material.toLowerCase().includes('linen') || specs.material.toLowerCase().includes('blockout')) {
      customAdditions += 8.00;
    } else if (specs.material.toLowerCase().includes('canvas') || specs.material.toLowerCase().includes('steel')) {
      customAdditions += 12.00;
    }
  }

  // 3. GSM adjustments
  if (specs.gsm) {
    if (specs.gsm >= 350 && specs.gsm < 400) {
      customAdditions += 3.00;
    } else if (specs.gsm >= 400) {
      customAdditions += 5.00;
    }
  }

  // 4. Finish adjustments
  if (specs.finish) {
    if (specs.finish.toLowerCase().includes('uv') || specs.finish.toLowerCase().includes('foil') || specs.finish.toLowerCase().includes('stamping')) {
      customAdditions += 7.00;
    } else if (specs.finish.toLowerCase().includes('glossy') || specs.finish.toLowerCase().includes('satin')) {
      customAdditions += 2.00;
    }
  }

  // Calculate unit cost with bulk discount factor
  const unitPrice = basePrice + customAdditions;
  let discountFactor = 1.0;
  if (quantity >= 1000) {
    discountFactor = 0.65; // 35% discount for massive volumes
  } else if (quantity >= 200) {
    discountFactor = 0.80; // 20% discount
  } else if (quantity >= 50) {
    discountFactor = 0.90; // 10% discount
  }

  const subtotal = unitPrice * quantity * discountFactor;
  const gst = subtotal * 0.18; // 18% GST standard
  const shipping = subtotal > 150 ? 0 : 15.00; // Free shipping above $150
  const total = subtotal + gst + shipping;

  return {
    baseCost: basePrice,
    customizations: Number(customAdditions.toFixed(2)),
    gst: Number(gst.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    total: Number(total.toFixed(2))
  };
};

exports.calculateEstimate = async (req, res) => {
  try {
    const { productId, size, material, gsm, finish, printingType, quantity } = req.body;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const priceDetails = calculateOrderCost(product, { size, material, gsm, finish, printingType }, parseInt(quantity) || 1);
    res.status(200).json(priceDetails);
  } catch (err) {
    console.error('Calculate estimate error:', err);
    res.status(500).json({ message: 'Error calculating pricing estimation.' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const {
      productId,
      size,
      material,
      gsm,
      finish,
      printingType,
      quantity,
      specialInstructions,
      deliveryAddress
    } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const priceDetails = calculateOrderCost(
      product,
      { size, material, gsm: parseInt(gsm), finish, printingType },
      parseInt(quantity) || 1
    );

    // Get artwork file details if uploaded
    let artworkFileObj = {};
    if (req.file) {
      artworkFileObj = {
        filename: req.file.originalname,
        filepath: `/uploads/${req.file.filename}`, // Serves uploads statically
        mimetype: req.file.mimetype,
        size: req.file.size
      };
    }

    const orderId = `ARC-${Math.floor(100000 + Math.random() * 900000)}`;
    const expectedDelivery = new Date();
    expectedDelivery.setDate(expectedDelivery.getDate() + 7); // Default 7 days expected

    const order = await Order.create({
      orderId,
      customerId: req.user.id,
      customerName: req.user.name,
      productName: product.name,
      productSpec: {
        size,
        material,
        gsm: gsm ? parseInt(gsm) : undefined,
        finish,
        printingType
      },
      quantity: parseInt(quantity),
      specialInstructions: specialInstructions || '',
      deliveryAddress,
      expectedDeliveryDate: expectedDelivery,
      artworkFile: req.file ? artworkFileObj : undefined,
      currentStatus: 'Pending',
      trackingTimeline: [
        {
          status: 'Pending',
          updatedAt: new Date(),
          comments: 'Order placed successfully and waiting for design verification.'
        }
      ],
      priceDetails
    });

    // Create Notification for Customer
    await Notification.create({
      userId: req.user.id,
      title: 'Order Placed',
      message: `Your print order ${orderId} has been successfully placed. Status: Pending.`,
      type: 'success',
      orderId: order._id
    });

    // Create Notification for Admin
    await Notification.create({
      userId: 'admin',
      title: 'New Print Order',
      message: `New order ${orderId} placed by customer ${req.user.name}.`,
      type: 'info',
      orderId: order._id
    });

    res.status(201).json({ message: 'Order submitted successfully.', order });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ message: 'Server error submitting print order.' });
  }
};

exports.getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id });
    // Sort by newest first
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(orders);
  } catch (err) {
    console.error('Get customer orders error:', err);
    res.status(500).json({ message: 'Server error retrieving your orders.' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({});
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(orders);
  } catch (err) {
    console.error('Get all orders error:', err);
    res.status(500).json({ message: 'Server error retrieving all orders.' });
  }
};

exports.getOrderDetails = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order details not found.' });
    }

    // Auth validation: must be user who placed it or an admin
    if (req.user.role !== 'admin' && order.customerId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied. You do not have permission to view this order.' });
    }

    res.status(200).json(order);
  } catch (err) {
    console.error('Get order details error:', err);
    res.status(500).json({ message: 'Server error retrieving order details.' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, comments, assignedDesigner, assignedStaff } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const updateFields = {};
    
    if (assignedDesigner !== undefined) {
      updateFields.assignedDesigner = assignedDesigner;
    }
    if (assignedStaff !== undefined) {
      updateFields.assignedStaff = assignedStaff;
    }

    if (status && status !== order.currentStatus) {
      updateFields.currentStatus = status;
      
      // Push timeline event
      const timelineEvent = {
        status,
        updatedAt: new Date(),
        comments: comments || `Order status updated to ${status}.`
      };

      if (process.env.USE_MOCK_DB === 'true') {
        const currentTimeline = order.trackingTimeline || [];
        currentTimeline.push(timelineEvent);
        updateFields.trackingTimeline = currentTimeline;
      } else {
        // Mongoose specific push
        await Order.findByIdAndUpdate(req.params.id, {
          $push: { trackingTimeline: timelineEvent }
        });
      }

      // Notify customer
      await Notification.create({
        userId: order.customerId,
        title: `Order Status: ${status}`,
        message: `Your print order ${order.orderId} status is now: ${status}.`,
        type: status === 'Cancelled' ? 'danger' : status === 'Delivered' ? 'success' : 'info',
        orderId: order._id
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    res.status(200).json({ message: 'Order updated successfully.', order: updatedOrder });
  } catch (err) {
    console.error('Update order status error:', err);
    res.status(500).json({ message: 'Server error updating order status.' });
  }
};
