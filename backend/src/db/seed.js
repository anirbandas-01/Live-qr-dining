import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { pool } from './pool.js';


const client = await pool.connect();

try {
    await client.query('BEGIN');

    const { rows: [restaurant] } = await client.query(
        `INSERT INTO restaurants (name, slug) VALUES ('Vojbari', 'vojbari')
        ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`, 
    );

    const rid = restaurant.id;

    //staff (all use the password "password123" -- development only!)
    const hash = await bcrypt.hash('password123', 10);
    const staff = [
        ['Owner', 'owner@vojbari.test', 'OWNER'],
        ['Cashier', 'cashier@vojbari.test', 'CASHIER'],
        ['Waiter', 'waiter@vojbari.test', 'WAITER'],
        ['Kitchen', 'kitchen@vojbari.test', 'KITCHEN'],
    ];

    for (const [name, email, role] of staff ) {
        await client.query (
            `INSERT INTO users (restaurant_id, name, email, password_hash, role) 
            VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
            [rid, name, email, hash, role],
        );
    }

    // 12 tables with random QR tokens
  for (let i = 1; i <= 12; i++) {
    await client.query(
      `INSERT INTO tables (restaurant_id, label, qr_token)
       VALUES ($1,$2,$3) ON CONFLICT (restaurant_id, label) DO NOTHING`,
      [rid, `Table ${i}`, crypto.randomBytes(16).toString('hex')],
    );
  }

  // Menu (prices in paise)
  const menu = {
    'Starters': [['Fish Fry', 12000, false], ['Veg Chop', 4000, true]],
    'Main Course': [['Kosha Mangsho', 32000, false], ['Shorshe Ilish', 38000, false], ['Paneer Butter Masala', 22000, true]],
    'Rice & Roti': [['Basanti Pulao', 12000, true], ['Luchi (4 pcs)', 6000, true]],
    'Desserts': [['Mishti Doi', 5000, true], ['Rasgulla (2 pcs)', 4000, true]],
  };


  const { rows: existing } = await client.query(
    'SELECT 1 FROM categories WHERE restaurant_id = $1 LIMIT 1', [rid],
  );

  if (existing.length === 0) {
    let order = 0;
    for (const [category, items] of Object.entries(menu)) {
      const { rows: [cat] } = await client.query(
        'INSERT INTO categories (restaurant_id, name, sort_order) VALUES ($1,$2,$3) RETURNING id',
        [rid, category, order++],
      );
      for (const [name, price, isVeg] of items) {
        await client.query(
          'INSERT INTO menu_items (category_id, name, price_paise, is_veg) VALUES ($1,$2,$3,$4)',
          [cat.id, name, price, isVeg],
        );
      }
    }
  }

  await client.query('COMMIT');
  console.log('Seed complete.');

} catch (err) {
  await client.query('ROLLBACK');
  console.error(err);
  process.exitCode = 1;
} finally {
    client.release();
    await pool.end();
}