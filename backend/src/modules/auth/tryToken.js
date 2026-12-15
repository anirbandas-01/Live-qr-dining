import { verifyCredentials, createToken, verifyToken } from './auth.service.js';
import { pool } from '../../db/pool.js';

const user = await verifyCredentials('owner@vojbari.test', 'password123');

const token = createToken(user);
console.log('Token:', token);

console.log('Decoded:', verifyToken(token));

try {
  verifyToken(token + 'x');
} catch (err) {
  console.log('Tampered token rejected:', err.message);
}

await pool.end();