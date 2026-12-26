import { query }  from '../../db/pool.js';

export async function getPublicMenu(slug) {

    //1. Find the restaurant from its slug
    const { rows: found } = await  query(
        'SELECT id, name, slug FROM restaurants WHERE slug = $1',
        [slug],
    );

    const restaurant = found[0];
    if(!restaurant) return null;

    //2. get all available items with their category
    const { rows } = await query(
        `SELECT c.id AS category_id, c.name AS category_name, m.id AS item_id, m.name, m.price_paise, m.is_veg, m.image_url
          FROM categories c
          JOIN menu_items m ON m.category_id = c.id
          WHERE c.restaurant_id = $1 AND m.is_available = true
          ORDER BY c.sort_order, c.name, m.name`,
          [restaurant.id],
    );

    //3. Turn flat rows into: categories -> items

    const categories = [];
    const byId = new Map();

    for(const row of rows) {
        let category = byId.get(row.category_id);
        if(!category) {
            category = { id: row.category_id, name: row.category_name, items: [] };
            byId.set(row.category_id, category);
            categories.push(category);
        }
        category.items.push({
            id: row.item_id,
            name: row.name,
            pricePaise: row.price_paise,
            isVeg: row.is_veg,
            imageUrl: row.image_url,
        });
    }

    return { restaurant, categories };
}