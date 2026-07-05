const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

// Seed default users if empty (for instant review capability)
const seedUsersIfNeeded = async () => {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding default user accounts for testing...');
      
      // Hash passwords
      const adminPassword = await User.hashPassword('admin123');
      const customerPassword = await User.hashPassword('customer123');
      
      // Create admin
      await User.create({
        name: 'M. Mohith Kumar',
        email: 'admin@printarcus.com',
        password: adminPassword,
        role: 'admin',
        companyName: 'PrintArcus Ltd.',
        phone: '+91 9014247180',
        address: 'H.O : # 16-65/1, Kapu veedhi, Srungavarapukota, Vizianagaram, A.P - 535145'
      });

      // Create customer
      await User.create({
        name: 'Mohit Kumar Customer',
        email: 'customer@printarcus.com',
        password: customerPassword,
        role: 'customer',
        companyName: 'MMK Universe',
        phone: '+91 9014247180',
        address: 'H.O : # 16-65/1, Kapu veedhi, Srungavarapukota, Vizianagaram, A.P - 535145'
      });
      
      console.log('✅ Seeded default user accounts. (admin@printarcus.com / customer@printarcus.com)');
    }
  } catch (err) {
    console.error('Failed to seed user accounts:', err);
  }
};

// Seed after 1.5s delay to ensure db is ready
setTimeout(seedUsersIfNeeded, 1500);

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, companyName, phone, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email address already exists.' });
    }

    // Hash password before saving
    const hashedPassword = await User.hashPassword(password);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'customer',
      companyName: companyName || '',
      phone: phone || '',
      address: address || '',
      profilePhoto: ''
    });

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Error registering account. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials. Please verify your email and password.' });
    }

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials. Please verify your email and password.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Authentication error. Please try again.' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Server error retrieving profile details.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, companyName, phone, address, profilePhoto } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          name,
          companyName,
          phone,
          address,
          profilePhoto: profilePhoto || ''
        }
      },
      { new: true }
    );

    res.status(200).json({
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        address: user.address,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error updating profile details.' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    const isMatch = await User.comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password provided is incorrect.' });
    }

    // Hash new password
    const hashedPassword = await User.hashPassword(newPassword);
    
    // Update password in DB
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error changing password.' });
  }
};
