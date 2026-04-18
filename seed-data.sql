-- Seed Data Script
-- Run after schema: psql -U postgres -d store_ratings -f seed-data.sql

-- Admin user (password: Admin123!)
INSERT INTO users (name, email, password, address, role) VALUES 
('System Admin', 'admin@store.com', '$2a$12$0kLh.z8hJ6V5e7f0G5X5.eJ5Y8jKz8v9W2X4y6Z0B2D4f6H8jK2L.', 'Admin Address 123', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Store Owner (password: Owner123!)
INSERT INTO users (name, email, password, address, role) VALUES 
('Store Owner One', 'owner1@store.com', '$2a$12$0kLh.z8hJ6V5e7f0G5X5.eJ5Y8jKz8v9W2X4y6Z0B2D4f6H8jK2L.', 'Owner Address 456', 'store_owner')
ON CONFLICT (email) DO NOTHING;

-- Normal Users (password: User123!)
INSERT INTO users (name, email, password, address, role) VALUES 
('John Doe', 'john@example.com', '$2a$12$0kLh.z8hJ6V5e7f0G5X5.eJ5Y8jKz8v9W2X4y6Z0B2D4f6H8jK2L.', 'User Address 789', 'user'),
('Jane Smith', 'jane@example.com', '$2a$12$0kLh.z8hJ6V5e7f0G5X5.eJ5Y8jKz8v9W2X4y6Z0B2D4f6H8jK2L.', 'User Address 101', 'user')
ON CONFLICT (email) DO NOTHING;

-- Stores
INSERT INTO stores (name, email, address, owner_id) VALUES 
('Coffee Shop ABC', 'coffee@store.com', '123 Main St', 3),
('Bakery DEF', 'bakery@store.com', '456 Oak Ave', 3)
ON CONFLICT (email) DO NOTHING;

-- Ratings
INSERT INTO ratings (user_id, store_id, rating) VALUES 
(4, 1, 5),
(5, 1, 4),
(4, 2, 3)
ON CONFLICT (user_id, store_id) DO NOTHING;

SELECT 'Seed data loaded!';
