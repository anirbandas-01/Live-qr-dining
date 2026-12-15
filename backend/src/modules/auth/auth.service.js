import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import bcrypt from 'bcrypt';
import { query } from '../../db/pool.js';


export async function verifyCredentials(email, password) {
    const { rows } = await query(
        `SELECT id, restaurant_id, name, email, password_hash, role
        FROM users
        WHERE email = $1 AND is_active = true `,
        [email.toLowerCase()],
    );

    const user = rows[0];
    if(!user) return null;

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) return null;

    //Return the user WITHOUT the password hash
    return {
        id: user.id,
        restaurantId: user.restaurant_id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}



export function createToken(user) {
    return jwt.sign(
        { sub: user.id, restaurantId: user.restaurantId, role: user.role },
        env.JWT_SECRET,
        { expiresIn: '12h' },
    );
}

export function verifyToken(token) {
    return jwt.verify(token, env.JWT_SECRET);
}


export async function getUserById(id) {
    const { rows } = await query(
        `SELECT id, restaurant_id, name, email, role 
        FROM users
        WHERE id = $1 AND is_active = true`,
        [id],
    );

    const user = rows[0];
    if(!user) return null;
    return {
        id: user.id,
        restaurantId: user.restaurant_id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}