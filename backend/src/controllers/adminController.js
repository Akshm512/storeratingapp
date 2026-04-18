const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const { userValidation, storeValidation, handleValidation } = require('../utils/validation');

const dashboardStats = async (req, res) => {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      pool.query('SELECT COUNT(*)::int FROM users'),
      pool.query('SELECT COUNT(*)::int FROM stores'),
      pool.query('SELECT COUNT(*)::int FROM ratings')
    ]);
    res.json({
      totalUsers: parseInt(usersCount.rows[0].count),
      totalStores: parseInt(storesCount.rows[0].count),
      totalRatings: parseInt(ratingsCount.rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createUser = [
  userValidation,
  handleValidation,
  async (req, res) => {
    try {
      const { name, email, password, address, role } = req.body;
      if (!['admin', 'user', 'store_owner'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      const hashedPassword = await bcrypt.hash(password, 12);
      const result = await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
        [name, email, hashedPassword, address, role]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        res.status(400).json({ message: 'Email already exists' });
      } else {
        res.status(500).json({ message: err.message });
      }
    }
  }
];

const createStore = [
  storeValidation,
  handleValidation,
  async (req, res) => {
    try {
      const { name, email, address, owner_id } = req.body;
      const result = await pool.query(
        'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, email, address, owner_id]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        res.status(400).json({ message: 'Email already exists' });
      } else {
        res.status(500).json({ message: err.message });
      }
    }
  }
];

const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'name', order = 'asc', name, email, address, role } = req.query;
    let query = `
      SELECT id, name, email, address, role, created_at 
      FROM users 
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (name) {
      query += ` AND LOWER(name) LIKE $${paramIndex} `;
      params.push(`%${name.toLowerCase()}%`);
      paramIndex++;
    }
    if (email) {
      query += ` AND LOWER(email) LIKE $${paramIndex} `;
      params.push(`%${email.toLowerCase()}%`);
      paramIndex++;
    }
    if (address) {
      query += ` AND LOWER(address) LIKE $${paramIndex} `;
      params.push(`%${address.toLowerCase()}%`);
      paramIndex++;
    }
    if (role) {
      query += ` AND role = $${paramIndex} `;
      params.push(role);
      paramIndex++;
    }

    query += ` ORDER BY ${sort} ${order} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const [usersResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query('SELECT COUNT(*)::int FROM users WHERE 1=1' + query.split('WHERE 1=1')[1]?.split(' ORDER')[0] || '', params.slice(0, -2))
    ]);

    res.json({
      data: usersResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(parseInt(countResult.rows[0].count) / parseInt(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const userResult = await pool.query('SELECT id, name, email, address, role FROM users WHERE id = $1', [id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    const user = userResult.rows[0];
    if (user.role === 'store_owner') {
      const storeResult = await pool.query('SELECT average_rating FROM stores WHERE owner_id = $1', [id]);
      user.average_rating = storeResult.rows[0]?.average_rating || 0;
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStores = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'name', order = 'asc', name, email, address } = req.query;
    let query = `
      SELECT id, name, email, address, owner_id, average_rating, rating_count 
      FROM stores 
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (name) {
      query += ` AND LOWER(name) LIKE $${paramIndex} `;
      params.push(`%${name.toLowerCase()}%`);
      paramIndex++;
    }
    if (email) {
      query += ` AND LOWER(email) LIKE $${paramIndex} `;
      params.push(`%${email.toLowerCase()}%`);
      paramIndex++;
    }
    if (address) {
      query += ` AND LOWER(address) LIKE $${paramIndex} `;
      params.push(`%${address.toLowerCase()}%`);
      paramIndex++;
    }

    query += ` ORDER BY ${sort} ${order} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const storesResult = await pool.query(query, params);
    res.json(storesResult.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { dashboardStats, createUser, createStore, getUsers, getUser, getStores };
