import env from "#config/env/env.js";
import { REQUEST_TIMEOUT_MS, RETRY_ATTEMPTS, RETRY_BACKOFF_MS } from "#config/constants.js";
import { WBTariffResponseSchema, type TariffRecord } from "#types/tariffs.js";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithTimeout(url: string, options: RequestInit, timeout: number): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(id);
        return response;
    } catch (error) {
        clearTimeout(id);
        throw error;
    }
}

async function fetchWithRetry(url: string, options: RequestInit): Promise<Response> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < RETRY_ATTEMPTS; attempt++) {
        try {
            const response = await fetchWithTimeout(url, options, REQUEST_TIMEOUT_MS);
            if (response.ok) {
                return response;
            }
            lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
        } catch (error) {
            lastError = error as Error;
        }

        if (attempt < RETRY_ATTEMPTS - 1) {
            await sleep(RETRY_BACKOFF_MS * (attempt + 1));
        }
    }

    throw lastError || new Error("Failed to fetch");
}

export async function fetchWBTariffs(): Promise<{ records: TariffRecord[]; fetchedAt: string }> {
    const fetchedAt = new Date().toISOString();

    const response = await fetchWithRetry(env.WB_API_URL, {
        method: "GET",
        headers: {
            "Authorization": env.WB_API_TOKEN,
            "Content-Type": "application/json",
        },
    });

    const data = await response.json();
    const validated = WBTariffResponseSchema.parse(data);

    const records: TariffRecord[] = validated.response.data.warehouseList.map((item) => ({
        warehouse_id: item.warehouseId,
        warehouse_name: item.warehouseName,
        box_delivery_and_storage_expr: item.boxDeliveryAndStorageExpr,
        box_delivery_base: item.boxDeliveryBase,
        box_delivery_liter: item.boxDeliveryLiter,
        box_storage_base: item.boxStorageBase,
        box_storage_liter: item.boxStorageLiter,
        coefficient: item.coefficient,
        fetched_at: fetchedAt,
    }));

    return { records, fetchedAt };
}
