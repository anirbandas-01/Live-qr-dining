import { loginSchema } from "./auth.schema.js";
import { verifyCredentials, createToken, getUserById } from "./auth.service.js";


export async function login(req, res) {
    const { email, password } = loginSchema.parse(req.body);

    const user = await verifyCredentials(email, password);
    if(!user) {
        return res.status(401).json({
            error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password' },
        });
    }

    const token = createToken(user);
    res.json({ token, user });
}

export async function me(req, res) {
    const user = await getUserById(req.user.id);
    if(!user) {
        return res.status(401).json({
            error: { code: 'UNAUTHORIZED', message: 'User no longer exists or is disabled' },
        });
    }

    res.json({ user });
}