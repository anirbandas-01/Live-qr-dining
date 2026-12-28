import crypto from 'node:crypto';
import { query } from '../../db/pool.js';
import { httpError } from '../../middleware/httpError.js';

function toTable(r) {
    return { id: r.id, label: r.label, qrToken: r.qr_token };
}

export async function listTables(restaurantId) {
    const { rows } = await query(
        `SELECT id, label, qr_token
        FROM tables
        WHERE restaurant_id = $1
        ORDER BY length(label), label`,
    [restaurantId],
    );
    return rows.map(toTable);
}

export async function createTable(restaurantId, { label }){
    const qrToken = crypto.randomBytes(16).toString('hex');

    try {
        const { rows } = await query(
         `INSERT INTO tables (restaurant_id, label, qr_token)
          VALUES ($1, $2, $3)
          RETURNING id, label, qr_token`,
          [restaurantId, label, qrToken],   
        );
        return toTable(rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            throw httpError(409, 'TABLE_LABEL_EXISTS', `A table named "${label}" already exists`);
        }
        throw err;
    }
}