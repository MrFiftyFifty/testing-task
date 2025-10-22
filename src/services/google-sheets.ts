import { google } from "googleapis";
import env from "#config/env/env.js";
import { SHEETS_TAB_NAME, SHEETS_HEADER } from "#config/constants.js";
import type { TariffRecord } from "#types/tariffs.js";
import fs from "fs";

async function getAuthClient() {
    if (!fs.existsSync(env.GOOGLE_CREDENTIALS_PATH)) {
        throw new Error(`Google credentials file not found at: ${env.GOOGLE_CREDENTIALS_PATH}`);
    }

    const auth = new google.auth.GoogleAuth({
        keyFile: env.GOOGLE_CREDENTIALS_PATH,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    return await auth.getClient();
}

async function ensureWorksheetExists(sheets: any, spreadsheetId: string): Promise<number> {
    const response = await sheets.spreadsheets.get({ spreadsheetId });
    const sheet = response.data.sheets?.find((s: any) => s.properties?.title === SHEETS_TAB_NAME);

    if (sheet) {
        return sheet.properties.sheetId;
    }

    const addSheetResponse = await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
            requests: [{
                addSheet: {
                    properties: {
                        title: SHEETS_TAB_NAME,
                    },
                },
            }],
        },
    });

    return addSheetResponse.data.replies[0].addSheet.properties.sheetId;
}

export async function updateGoogleSheet(spreadsheetId: string, tariffs: TariffRecord[]): Promise<void> {
    const authClient = await getAuthClient();
    const sheets = google.sheets({ version: "v4", auth: authClient as any });

    await ensureWorksheetExists(sheets, spreadsheetId);

    const rows = tariffs.map((t) => [
        t.warehouse_name,
        t.warehouse_id,
        t.coefficient,
        t.box_delivery_base,
        t.box_delivery_liter,
        t.box_storage_base,
        t.box_storage_liter,
        t.box_delivery_and_storage_expr,
        new Date(t.fetched_at).toISOString(),
    ]);

    await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: `${SHEETS_TAB_NAME}!A:Z`,
    });

    await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${SHEETS_TAB_NAME}!A1`,
        valueInputOption: "RAW",
        requestBody: {
            values: [SHEETS_HEADER, ...rows],
        },
    });
}

export async function updateAllSheets(tariffs: TariffRecord[], sheetIds: string[]): Promise<void> {
    const results = await Promise.allSettled(
        sheetIds.map(async (sheetId) => {
            try {
                await updateGoogleSheet(sheetId, tariffs);
                return { sheetId, success: true };
            } catch (error) {
                console.error(`Failed to update sheet ${sheetId}:`, (error as Error).message);
                return { sheetId, success: false, error: (error as Error).message };
            }
        })
    );

    const successful = results.filter((r) => r.status === "fulfilled" && r.value.success).length;
    const failed = results.filter((r) => r.status === "rejected" || (r.status === "fulfilled" && !r.value.success)).length;

    console.log(`Sheets update completed: ${successful} successful, ${failed} failed`);
}
