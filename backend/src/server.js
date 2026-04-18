const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/user', require('./routes/user'));
app.use('/api/storeowner', require('./routes/storeOwner'));

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Store Ratings API v1.0 - Ready!',
    endpoints: {
      health: '/health',
      auth: '/api/auth/login (POST), /api/auth/register (POST)',
      admin: '/api/admin/dashboard (GET), /api/admin/users (GET/POST), /api/admin/stores (GET/POST)',
      user: '/api/user/stores (GET), /api/user/rate/:storeId (POST)',
      storeowner: '/api/storeowner/dashboard (GET)'
    },
    testUsers: {
      admin: 'admin@store.com / Admin123!',
      user: 'john@example.com / User123!',
      storeOwner: 'owner1@store.com / Owner123!'
    }
  });
});

// Health check
app.get('/health', async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as time, version() as pg_version');
    client.release();
    res.json({ status: 'OK', db: 'connected', time: result.rows[0].time });
  } catch (err) {
    res.status(500).json({ status: 'Error', db: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📋 Setup: .env -> DB creds, psql schema.sql, seed-data.sql');
});
