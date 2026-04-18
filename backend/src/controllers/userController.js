const pool = require('../config/database');
const { ratingValidation, handleValidation } = require('../utils/validation');

const getStores = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'name', order = 'asc', name, address } = req.query;
    let query = `
      SELECT s.id, s.name, s.address, s.average_rating, 
             COALESCE(r.rating, null) as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id AND r.user_id = $1
      WHERE 1=1
    `;
    const params = [req.user.id];
    let paramIndex = 2;

    if (name) {
      query += ` AND LOWER(s.name) LIKE $${paramIndex} `;
      params.push(`%${name.toLowerCase()}%`);
      paramIndex++;
    }
    if (address) {
      query += ` AND LOWER(s.address) LIKE $${paramIndex} `;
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

const submitRating = [
  ratingValidation,
  handleValidation,
  async (req, res) => {
    try {
      const { storeId } = req.params;
      const { rating } = req.body;

      // Upsert rating
      await pool.query(`
        INSERT INTO ratings (user_id, store_id, rating)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, store_id) DO UPDATE SET rating = $3
      `, [req.user.id, storeId, rating]);

      // Recalc avg (trigger will handle if set, or manual)
      await pool.query(`
        UPDATE stores 
        SET total_rating = (SELECT COALESCE(SUM(rating), 0) FROM ratings WHERE store_id = $1),
            rating_count = (SELECT COUNT(*) FROM ratings WHERE store_id = $1)
        WHERE id = $1
      `, [storeId]);

      res.json({ message: 'Rating submitted/updated' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
];

module.exports = { getStores, submitRating };
