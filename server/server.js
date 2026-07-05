require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

// Initialize app
const app = express();
const PORT = process.env.PORT || 5000;

// Standard Middlewares
app.use(cors({
  origin: '*', // Allow all origins for development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Async bootstrap function to resolve DB mode before loading models & routes
async function bootstrap() {
  // 1. Establish Database Connection (sets USE_MOCK_DB flag)
  await connectDB();
  console.log(`Database initialized in mode: ${process.env.USE_MOCK_DB === 'true' ? 'LOCAL JSON Persistent' : 'MongoDB Atlas'}`);

  // 2. Import Routes (now safely reading the correct DB flag)
  const authRoutes = require('./routes/auth');
  const productRoutes = require('./routes/products');
  const orderRoutes = require('./routes/orders');
  const quoteRoutes = require('./routes/quotes');
  const dashboardRoutes = require('./routes/dashboard');
  const userRoutes = require('./routes/users');

  // 3. Mount Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/quotes', quoteRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/users', userRoutes);

  // Home route
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      message: 'PrintArcus Server API running successfully.',
      databaseMode: process.env.USE_MOCK_DB === 'true' ? 'JSON Local storage fallback' : 'MongoDB Atlas'
    });
  });

  // Global Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
      message: err.message || 'An internal server error occurred.'
    });
  });

  // Start Server
  app.listen(PORT, () => {
    console.log(`🚀 PrintArcus Server is listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error('Failed to bootstrap PrintArcus Server:', err);
});
