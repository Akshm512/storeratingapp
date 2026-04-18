const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { userValidation, handleValidation } = require('../utils/validation');

const register = [
  userValidation,
  handleValidation,
  async (req, res) => {
    try {
      const { name, email, password, address } = req.body;
      const hashedPassword = await bcrypt.hash(password, 12);

      const result = await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
        [name, email, hashedPassword, address, 'user']
      );

      const token = jwt.sign({ id: result.rows[0].id, role: result.rows[0].role }, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.json({ token, user: result.rows[0] });
    } catch (err) {
      if (err.code === '23505') { // unique violation
        res.status(400).json({ message: 'Email already exists' });
      } else {
        res.status(500).json({ message: err.message });
      }
    }
  }
];

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const hashedNew = await bcrypt.hash(newPassword, 12);

    const result = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(oldPassword, result.rows[0].password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Old password incorrect' });
    }

    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedNew, req.user.id]);
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, changePassword };
