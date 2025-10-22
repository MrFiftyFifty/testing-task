import cron from "node-cron";
import env from "#config/env/env.js";
import { fetchWBTariffs } from "./wb-api.js";
import { insertTariffsSnapshot, getLatestTariffsForExport, getSpreadsheetIds } from "./database.js";
import { updateAllSheets } from "./google-sheets.js";

type ScheduledJob = {
    name: string;
    task: cron.ScheduledTask;
};

const jobs: ScheduledJob[] = [];

async function fetchAndStoreTariffs(): Promise<void> {
    const startTime = Date.now();
    console.log(`[FETCH] Starting tariffs fetch at ${new Date().toISOString()}`);

    try {
        const { records, fetchedAt } = await fetchWBTariffs();
        const count = await insertTariffsSnapshot(records);
        const duration = Date.now() - startTime;

        console.log(`[FETCH] Completed: ${count} records inserted, fetched_at: ${fetchedAt}, duration: ${duration}ms`);
    } catch (error) {
        const duration = Date.now() - startTime;
        console.error(`[FETCH] Failed after ${duration}ms:`, (error as Error).message);
    }
}

async function updateSheetsJob(): Promise<void> {
    const startTime = Date.now();
    console.log(`[SHEETS] Starting sheets update at ${new Date().toISOString()}`);

    try {
        const tariffs = await getLatestTariffsForExport();
        const sheetIds = await getSpreadsheetIds();

        if (sheetIds.length === 0) {
            console.log(`[SHEETS] No sheet IDs configured, skipping update`);
            return;
        }

        await updateAllSheets(tariffs, sheetIds);
        const duration = Date.now() - startTime;

        console.log(`[SHEETS] Completed: ${tariffs.length} tariffs sent to ${sheetIds.length} sheets, duration: ${duration}ms`);
    } catch (error) {
        const duration = Date.now() - startTime;
        console.error(`[SHEETS] Failed after ${duration}ms:`, (error as Error).message);
    }
}

export function startSchedulers(): void {
    const fetchJob = cron.schedule(env.FETCH_CRON_SCHEDULE, fetchAndStoreTariffs);
    jobs.push({ name: "fetch-tariffs", task: fetchJob });
    console.log(`[SCHEDULER] Fetch job scheduled: ${env.FETCH_CRON_SCHEDULE}`);

    const sheetsJob = cron.schedule(env.SHEETS_UPDATE_CRON_SCHEDULE, updateSheetsJob);
    jobs.push({ name: "update-sheets", task: sheetsJob });
    console.log(`[SCHEDULER] Sheets update job scheduled: ${env.SHEETS_UPDATE_CRON_SCHEDULE}`);

    console.log(`[SCHEDULER] ${jobs.length} jobs started`);
}

export function stopSchedulers(): void {
    jobs.forEach((job) => {
        job.task.stop();
        console.log(`[SCHEDULER] Stopped job: ${job.name}`);
    });
    jobs.length = 0;
}
