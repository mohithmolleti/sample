const User = require('../models/User');
const Order = require('../models/Order');

exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' });
    
    // Enrich customers with their order stats
    const enrichedCustomers = [];
    for (const customer of customers) {
      const orders = await Order.find({ customerId: customer._id });
      const totalSpent = orders
        .filter(o => o.currentStatus !== 'Cancelled')
        .reduce((sum, o) => sum + (o.priceDetails.total || 0), 0);

      enrichedCustomers.push({
        id: customer._id,
        name: customer.name,
        email: customer.email,
        companyName: customer.companyName,
        phone: customer.phone,
        address: customer.address,
        orderCount: orders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
        createdAt: customer.createdAt
      });
    }

    res.status(200).json(enrichedCustomers);
  } catch (err) {
    console.error('Get customers error:', err);
    res.status(500).json({ message: 'Server error retrieving customer listing.' });
  }
};

exports.getCustomerDetails = async (req, res) => {
  try {
    const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    const orders = await Order.find({ customerId: customer._id });
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalSpent = orders
      .filter(o => o.currentStatus !== 'Cancelled')
      .reduce((sum, o) => sum + (o.priceDetails.total || 0), 0);

    res.status(200).json({
      profile: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        companyName: customer.companyName,
        phone: customer.phone,
        address: customer.address,
        createdAt: customer.createdAt
      },
      orders,
      stats: {
        orderCount: orders.length,
        totalSpent: Number(totalSpent.toFixed(2))
      }
    });
  } catch (err) {
    console.error('Get customer details error:', err);
    res.status(500).json({ message: 'Server error retrieving customer profile.' });
  }
};
