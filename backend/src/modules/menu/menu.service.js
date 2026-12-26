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

function httpError(status, code, message) {
    return Object.assign(new Error(message), { status, code });
}

export async function listCategories(restaurantId) {
    const { rows } = await query(
        `SELECT c.id, c.name, c.sort_order,
          (SELECT COUNT(*) FROM menu_items m WHERE m.category_id = c.id)::int AS item_count
        FROM categories c
        WHERE c.restaurant_id = $1
        ORDER BY c.sort_order, c.name`,
        [restaurantId],
    );

    return rows.map((r) => ({
        id: r.id,
        name: r.name,
        sortOrder: r.sort_order,
        itemCount: r.item_count,
    }));
}

export async function createCategory(restaurantId, { name, sortOrder }) {
    const { rows } = await query(
        `INSERT INTO categories (restaurant_id, name, sort_order)
        VALUES ($1, $2, $3)
        RETURNING id, name, sort_order`,
        [restaurantId, name, sortOrder],
    );
    const r = rows[0];
    return { id:r.id, name: r.name, sortOrder: r.sort_order, itemCount: 0};
}

export async function updateCategory(restaurantId, id, { name, sortOrder}) {
    const { rows } = await query(
        `UPDATE categories
     SET name = COALESCE($3, name),
         sort_order = COALESCE($4, sort_order)
     WHERE id = $1 AND restaurant_id = $2
     RETURNING id, name, sort_order`,
     [id, restaurantId, name ?? null, sortOrder ?? null],
    );
    const r = rows[0];
    if (!r) throw httpError(404, 'CATEGORY_NOT_FOUND', 'Category not found');
    return {id: r.id, name: r.name, sortOrder: r.sort_order} ;
}

export async function deleteCategory(restaurantId, id) {
    const { rows: found } = await query (
        'SELECT id FROM categories WHERE id = $1 AND restaurant_id = $2',
        [id, restaurantId],
    );
    if(found.length === 0) {
        throw httpError(404, 'CATEGORY_NOT_FOUND', 'Category not found');
    }
    const { rows:count } = await query(
        'SELECT COUNT(*)::int AS n FROM menu_items WHERE category_id = $1',
        [id],
    );
    if(count[0].n > 0) {
        throw httpError(409, 'CATEGORY_NOT_EMPTY', 'Move or delete the items in this category first');
    }
    await query('DELETE FROM categories WHERE id = $1', [id]);
}