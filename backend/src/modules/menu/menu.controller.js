import { getPublicMenu } from "./menu.service.js";

export async function getMenu(req, res) {
    const menu = await getPublicMenu(req.params.slug);

    if(!menu) {
        return res.status(404).json({
            error: { code: 'RESTAURANT_NOT_FOUND', message: 'Restaurant not found'},
        });
    }

    res.json(menu);
}