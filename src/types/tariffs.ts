import { z } from "zod";

export const WBTariffItemSchema = z.object({
    warehouseId: z.number(),
    warehouseName: z.string(),
    boxDeliveryAndStorageExpr: z.number(),
    boxDeliveryBase: z.number(),
    boxDeliveryLiter: z.number(),
    boxStorageBase: z.number(),
    boxStorageLiter: z.number(),
    coefficient: z.number(),
});

export const WBTariffResponseSchema = z.object({
    response: z.object({
        data: z.object({
            warehouseList: z.array(WBTariffItemSchema),
        }),
    }),
});

export type WBTariffItem = z.infer<typeof WBTariffItemSchema>;
export type WBTariffResponse = z.infer<typeof WBTariffResponseSchema>;

export type TariffRecord = {
    warehouse_id: number;
    warehouse_name: string;
    box_delivery_and_storage_expr: number;
    box_delivery_base: number;
    box_delivery_liter: number;
    box_storage_base: number;
    box_storage_liter: number;
    coefficient: number;
    fetched_at: string;
};
