const pool = require('../config/database');

const dashboard = async (req, res) => {
  try {
    // Get user's store
    const storeResult = await pool.query(
      'SELECT id, name, average_rating, rating_count FROM stores WHERE owner_id = $1', 
      [req.user.id]
    );
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for owner' });
    }
    const store = storeResult.rows[0];

    // Get raters
    const raters = await pool.query(`
      SELECT u.name, u.email, r.rating, r.created_at 
      FROM ratings r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.store_id = $1 
      ORDER BY r.created_at DESC
    `, [store.id]);

    res.json({ store, raters: raters.rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { dashboard };
