import knex from "#postgres/knex.js";
import env from "#config/env/env.js";
import type { TariffRecord } from "#types/tariffs.js";

export async function insertTariffsSnapshot(records: TariffRecord[]): Promise<number> {
    return await knex.transaction(async (trx) => {
        const inserted = await trx("wb_tariffs").insert(records);
        return inserted.length;
    });
}

export async function getLatestTariffsForExport(): Promise<TariffRecord[]> {
    const results = await knex.raw(`
        WITH ranked AS (
            SELECT 
                warehouse_id,
                warehouse_name,
                box_delivery_and_storage_expr,
                box_delivery_base,
                box_delivery_liter,
                box_storage_base,
                box_storage_liter,
                coefficient,
                fetched_at,
                ROW_NUMBER() OVER (PARTITION BY warehouse_id ORDER BY fetched_at DESC) as rn
            FROM wb_tariffs
        )
        SELECT 
            warehouse_id,
            warehouse_name,
            box_delivery_and_storage_expr,
            box_delivery_base,
            box_delivery_liter,
            box_storage_base,
            box_storage_liter,
            coefficient,
            fetched_at
        FROM ranked
        WHERE rn = 1
        ORDER BY coefficient ASC
    `);

    return results.rows.map((row: any) => ({
        warehouse_id: row.warehouse_id,
        warehouse_name: row.warehouse_name,
        box_delivery_and_storage_expr: parseFloat(row.box_delivery_and_storage_expr),
        box_delivery_base: parseFloat(row.box_delivery_base),
        box_delivery_liter: parseFloat(row.box_delivery_liter),
        box_storage_base: parseFloat(row.box_storage_base),
        box_storage_liter: parseFloat(row.box_storage_liter),
        coefficient: parseFloat(row.coefficient),
        fetched_at: row.fetched_at,
    }));
}

export async function getSpreadsheetIds(): Promise<string[]> {
    const results = await knex("spreadsheets").select("spreadsheet_id");
    
    if (results.length > 0) {
        return results.map((row) => row.spreadsheet_id);
    }

    if (env.GOOGLE_SHEET_IDS && env.GOOGLE_SHEET_IDS.trim()) {
        return env.GOOGLE_SHEET_IDS.split(",").map((id) => id.trim()).filter(Boolean);
    }

    return [];
}
