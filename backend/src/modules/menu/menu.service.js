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


function toItem(r) {
    return {
        id: r.id,
        categoryId: r.category_id,
        name: r.name,
        pricePaise: r.pricePaise,
        isVeg: r.is_veg,
        isAvailable: r.is_available,
        imageUrl: r.image_url,
    };
}


async function assertCategoryOwned(restaurantId, categoryId) {
    const {rows} = await query(
        'SELECT 1 FROM categories WHERE id = $1 AND restaurant_id = $2',
        [categoryId, restaurantId],
    );
    if(rows.length === 0) {
         throw httpError(404, 'CATEGORY_NOT_FOUND', 'Category not found');
    }
}


export async function listItems(restaurantId, categoryId) {
    const { rows } = await query(
      `SELECT m.id, m.category_id, m.name, m.price_paise, m.is_veg, m.is_available, m.image_url
     FROM menu_items m
     JOIN categories c ON c.id = m.category_id
     WHERE c.restaurant_id = $1
       AND ($2::uuid IS NULL OR m.category_id = $2)
     ORDER BY c.sort_order, m.name`,
    [restaurantId, categoryId ?? null],  
    );
    return rows.map(toItem);
}


export async function createItem(restaurantId, data) {
    await assertCategoryOwned(restaurantId, data.categoryId);

    const { rows } = await query(
        `INSERT INTO menu_items (category_id, name, price_paise, is_veg, is_available, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, category_id, name, price_paise, is_veg, is_available, image_url`,
    [
      data.categoryId,
      data.name,
      data.pricePaise,
      data.isVeg,
      data.isAvailable,
      data.imageUrl ?? null,
    ],
  );
  return toItem(rows[0]);
}


export async function updateItem(restaurantId, id, data) {
    if(data.categoryId) {
        await assertCategoryOwned(restaurantId, data.categoryId);
    }

    const { rows } = await query(
         `UPDATE menu_items m
     SET category_id  = COALESCE($3, m.category_id),
         name         = COALESCE($4, m.name),
         price_paise  = COALESCE($5, m.price_paise),
         is_veg       = COALESCE($6, m.is_veg),
         is_available = COALESCE($7, m.is_available),
         image_url    = CASE WHEN $8 THEN $9 ELSE m.image_url END
     FROM categories c
     WHERE m.id = $1
       AND c.id = m.category_id
       AND c.restaurant_id = $2
     RETURNING m.id, m.category_id, m.name, m.price_paise, m.is_veg, m.is_available, m.image_url`,
    [
      id,
      restaurantId,
      data.categoryId ?? null,
      data.name ?? null,
      data.pricePaise ?? null,
      data.isVeg ?? null,
      data.isAvailable ?? null,
      data.imageUrl !== undefined,
      data.imageUrl ?? null,
    ],
    );
    if (rows.length === 0){
        throw httpError(404, 'ITEM_NOT_FOUND', 'Menu item not found');
    }
    return toItem(rows[0]);
}