import { createTableSchema } from "./tables.schema.js";
import { listTables, createTable } from "./tables.service.js";


export async function getTables(req, res) {
    const tables = await listTables(req.user.restaurantId);
    res.json({ tables });
}

export async function postTables(req, res) {
    const data = createTableSchema.parse(req.body);
    const table = await createTable(req.user.restaurantId, data);
    res.status(201).json({ table });
}