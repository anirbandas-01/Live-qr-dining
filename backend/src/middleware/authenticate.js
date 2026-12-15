import { verifyToken } from "../modules/auth/auth.service.js";

function unauthorized(res, message) {
    return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message },
    });
}

export function authenticate(req, res, next){
    const header = req.headers.authorization;

    if(!header || !header.startsWith('Bearer ')) {
        return unauthorized(res, 'Missing or malformed Authorization header');
    }

    const token = header.slice(7);

    try {
        const payload = verifyToken(token);
        req.user = {
            id: payload.sub,
            restaurantId: payload.restaurantId,
            role: payload.role,
        };
        next();
    } catch {
        return unauthorized(res, 'Invalid or expired token');
    }
}