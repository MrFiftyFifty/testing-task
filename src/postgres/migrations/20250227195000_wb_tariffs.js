const DECIMAL_PRECISION = 10;
const DECIMAL_SCALE = 2;

export async function up(knex) {
    return knex.schema.createTable("wb_tariffs", (table) => {
        table.increments("id").primary();
        table.text("warehouse_name").notNullable();
        table.integer("warehouse_id").notNullable();
        table.decimal("box_delivery_and_storage_expr", DECIMAL_PRECISION, DECIMAL_SCALE);
        table.decimal("box_delivery_base", DECIMAL_PRECISION, DECIMAL_SCALE);
        table.decimal("box_delivery_liter", DECIMAL_PRECISION, DECIMAL_SCALE);
        table.decimal("box_storage_base", DECIMAL_PRECISION, DECIMAL_SCALE);
        table.decimal("box_storage_liter", DECIMAL_PRECISION, DECIMAL_SCALE);
        table.decimal("coefficient", DECIMAL_PRECISION, DECIMAL_SCALE).notNullable();
        table.timestamp("fetched_at", { useTz: true }).notNullable();
        table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

        table.index(["warehouse_id", "fetched_at"]);
        table.index(["fetched_at"]);
    });
}

export async function down(knex) {
    return knex.schema.dropTable("wb_tariffs");
}
