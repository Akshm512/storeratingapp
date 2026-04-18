-- Database Schema for Store Ratings App
-- Run: psql -U postgres -d store_ratings -f db-schema.sql

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL CHECK (LENGTH(name) >= 20 AND LENGTH(name) <= 60),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  address VARCHAR(400),
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'user', 'store_owner')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stores table
CREATE TABLE stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address VARCHAR(400) NOT NULL,
  owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  average_rating DECIMAL(3,2) GENERATED ALWAYS AS (
    CASE WHEN cnt > 0 THEN total / cnt ELSE 0 END
  ) STORED,
  total_rating DECIMAL(10,2) GENERATED ALWAYS AS (COALESCE((SELECT SUM(rating) FROM ratings WHERE store_id = stores.id), 0)) STORED,
  rating_count INTEGER GENERATED ALWAYS AS (COALESCE((SELECT COUNT(*) FROM ratings WHERE store_id = stores.id), 0)) STORED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ratings table
CREATE TABLE ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, store_id)
);

-- Indexes for performance (filter/sort/search)
CREATE INDEX idx_users_name ON users(name);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_address ON users(address);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_stores_name ON stores(name);
CREATE INDEX idx_stores_email ON stores(email);
CREATE INDEX idx_stores_address ON stores(address);
CREATE INDEX idx_ratings_user_store ON ratings(user_id, store_id);

-- View for store avg (alternative)
CREATE OR REPLACE VIEW store_averages AS
SELECT 
  s.id, s.name, s.email, s.address, s.owner_id,
  COALESCE(AVG(r.rating), 0) as avg_rating,
  COUNT(r.id) as rating_count
FROM stores s
LEFT JOIN ratings r ON s.id = r.store_id
GROUP BY s.id;

COMMENT ON TABLE users IS 'Users with roles: admin, user, store_owner';
COMMENT ON TABLE stores IS 'Stores owned by store_owners';
COMMENT ON TABLE ratings IS 'User ratings for stores (1-5)';
