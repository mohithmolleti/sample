const Quote = require('../models/Quote');
const Notification = require('../models/Notification');

exports.createQuoteRequest = async (req, res) => {
  try {
    const { productName, size, material, gsm, finish, printingType, quantity, specialInstructions } = req.body;

    const quoteId = `QT-${Math.floor(100000 + Math.random() * 900000)}`;

    const quote = await Quote.create({
      quoteId,
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      productName,
      productSpec: {
        size,
        material,
        gsm: gsm ? parseInt(gsm) : undefined,
        finish,
        printingType
      },
      quantity: parseInt(quantity) || 1,
      specialInstructions: specialInstructions || '',
      status: 'Pending',
      estimatedPrice: 0,
      adminNotes: ''
    });

    // Notify customer
    await Notification.create({
      userId: req.user.id,
      title: 'Quote Requested',
      message: `Your quote request ${quoteId} has been submitted for review.`,
      type: 'info'
    });

    // Notify Admin
    await Notification.create({
      userId: 'admin',
      title: 'New Quote Request',
      message: `New quote ${quoteId} requested by ${req.user.name}.`,
      type: 'info'
    });

    res.status(201).json({ message: 'Quote request submitted successfully.', quote });
  } catch (err) {
    console.error('Create quote request error:', err);
    res.status(500).json({ message: 'Server error submitting quote request.' });
  }
};

exports.getCustomerQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({ customerId: req.user.id });
    quotes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(quotes);
  } catch (err) {
    console.error('Get customer quotes error:', err);
    res.status(500).json({ message: 'Server error retrieving your quote requests.' });
  }
};

exports.getAllQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({});
    quotes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(quotes);
  } catch (err) {
    console.error('Get all quotes error:', err);
    res.status(500).json({ message: 'Server error retrieving all quotes.' });
  }
};

exports.updateQuote = async (req, res) => {
  try {
    const { status, estimatedPrice, adminNotes } = req.body;

    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ message: 'Quote request not found.' });
    }

    const updateFields = {};
    if (status) updateFields.status = status;
    if (estimatedPrice !== undefined) updateFields.estimatedPrice = parseFloat(estimatedPrice);
    if (adminNotes !== undefined) updateFields.adminNotes = adminNotes;

    const updatedQuote = await Quote.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    // Notify customer
    await Notification.create({
      userId: quote.customerId,
      title: `Quote Update: ${status}`,
      message: `Your quote request ${quote.quoteId} has been marked as ${status}. ${
        status === 'Generated' ? `Estimated price: $${estimatedPrice}.` : ''
      }`,
      type: status === 'Approved' || status === 'Generated' ? 'success' : status === 'Rejected' ? 'danger' : 'info'
    });

    res.status(200).json({ message: 'Quote updated successfully.', quote: updatedQuote });
  } catch (err) {
    console.error('Update quote error:', err);
    res.status(500).json({ message: 'Server error updating quote request.' });
  }
};
