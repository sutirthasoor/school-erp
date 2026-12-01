const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

// Import routes
const authRoutes = require('./routes/authRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const studentRoutes = require('./routes/studentRoutes');
const parentRoutes = require('./routes/parentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const officeRoutes = require('./routes/officeRoutes');
const accountingRoutes = require('./routes/accountingRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const extraRoutes = require('./routes/extraRoutes');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');

// Import config
const { initializeSupabase } = require('./config/supabase');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Initialize Supabase
initializeSupabase();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((o) => o.trim()),
  allowedHeaders: ['Content-Type', 'Authorization', 'X-School-Id'],
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);
// extra* routers first so literal paths (e.g. /vouchers/bulk-delete) win over /:id
app.use('/api/admin', extraRoutes.admin);
app.use('/api/accounting', extraRoutes.accounting);
app.use('/api/office', extraRoutes.office);
app.use('/api/teachers', teacherRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/office', officeRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/inventory', inventoryRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'School Management System API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('\x1b[36m%s\x1b[0m', '═══════════════════════════════════════════');
  console.log('\x1b[32m%s\x1b[0m', '🚀 School Management System Backend');
  console.log('\x1b[36m%s\x1b[0m', '═══════════════════════════════════════════');
  console.log(`\x1b[33m📡 Server running on: \x1b[0mhttp://localhost:${PORT}`);
  console.log(`\x1b[33m🔗 API Base URL: \x1b[0mhttp://localhost:${PORT}/api`);
  console.log(`\x1b[33m💚 Health Check: \x1b[0mhttp://localhost:${PORT}/api/health`);
  console.log(`\x1b[33m🌍 Environment: \x1b[0m${process.env.NODE_ENV}`);
  console.log('\x1b[36m%s\x1b[0m', '═══════════════════════════════════════════');
});

module.exports = app;