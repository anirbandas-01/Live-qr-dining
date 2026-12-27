import { rateLimit } from 'express-rate-limit';


function tooMany(message) {
    return {
        error: { code: 'RATE_LIMITED', message },
    };
}

export const publicLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: tooMany('Too many requests, please slow down'),
});

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: tooMany('Too many failed login attempts, try again later'),
});