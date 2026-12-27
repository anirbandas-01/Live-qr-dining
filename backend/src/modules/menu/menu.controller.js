import { getPublicMenu, listCategories,createCategory,updateCategory,deleteCategory,listItems,createItem,updateItem } from "./menu.service.js";
import {idParamSchema, createCategorySchema, updateCategorySchema, createItemSchema, updateItemSchema, listItemsQuerySchema} from "./menu.schema.js";

export async function getMenu(req, res) {
    const menu = await getPublicMenu(req.params.slug);

    if(!menu) {
        return res.status(404).json({
            error: { code: 'RESTAURANT_NOT_FOUND', message: 'Restaurant not found'},
        });
    }

    res.json(menu);
}


export async function getCategories(req, res) {
  const categories = await listCategories(req.user.restaurantId);
  res.json({ categories });
}

export async function postCategory(req, res) {
  const data = createCategorySchema.parse(req.body);
  const category = await createCategory(req.user.restaurantId, data);
  res.status(201).json({ category });
}

export async function patchCategory(req, res) {
  const { id } = idParamSchema.parse(req.params);
  const data = updateCategorySchema.parse(req.body);
  const category = await updateCategory(req.user.restaurantId, id, data);
  res.json({ category });
}

export async function removeCategory(req, res) {
  const { id } = idParamSchema.parse(req.params);
  await deleteCategory(req.user.restaurantId, id);
  res.status(204).end();
}

export async function getItems(req, res) {
    const { categoryId } = listItemsQuerySchema.parse(req.query);
    const items = await listItems(req.user.restaurantId, categoryId);
    res.json({ items });
}

export async function postItem(req, res) {
  const data = createItemSchema.parse(req.body);
  const item = await createItem(req.user.restaurantId, data);
  res.status(201).json({ item });
}

export async function patchItem(req, res) {
  const { id } = idParamSchema.parse(req.params);
  const data = updateItemSchema.parse(req.body);
  const item = await updateItem(req.user.restaurantId, id , data);
  res.json({ item });
}