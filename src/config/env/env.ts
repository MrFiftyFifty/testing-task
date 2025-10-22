import dotenv from "dotenv";
import { z } from "zod";
import { DEFAULT_APP_PORT, DEFAULT_CRON_HOURLY } from "#config/constants.js";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.union([z.undefined(), z.enum(["development", "production"])]),
    POSTGRES_HOST: z.union([z.undefined(), z.string()]),
    POSTGRES_PORT: z
        .string()
        .regex(/^[0-9]+$/)
        .transform((value) => parseInt(value)),
    POSTGRES_DB: z.string(),
    POSTGRES_USER: z.string(),
    POSTGRES_PASSWORD: z.string(),
    APP_PORT: z.union([
        z.undefined(),
        z
            .string()
            .regex(/^[0-9]+$/)
            .transform((value) => parseInt(value)),
    ]),
    WB_API_TOKEN: z.string().min(1),
    WB_API_URL: z.string().url(),
    GOOGLE_CREDENTIALS_PATH: z.string().min(1),
    GOOGLE_SHEET_IDS: z.string(),
    FETCH_CRON_SCHEDULE: z.string().default(DEFAULT_CRON_HOURLY),
    SHEETS_UPDATE_CRON_SCHEDULE: z.string().default(DEFAULT_CRON_HOURLY),
});

const env = envSchema.parse({
    POSTGRES_HOST: process.env.POSTGRES_HOST,
    POSTGRES_PORT: process.env.POSTGRES_PORT,
    POSTGRES_DB: process.env.POSTGRES_DB,
    POSTGRES_USER: process.env.POSTGRES_USER,
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
    APP_PORT: process.env.APP_PORT ?? DEFAULT_APP_PORT,
    WB_API_TOKEN: process.env.WB_API_TOKEN,
    WB_API_URL: process.env.WB_API_URL,
    GOOGLE_CREDENTIALS_PATH: process.env.GOOGLE_CREDENTIALS_PATH,
    GOOGLE_SHEET_IDS: process.env.GOOGLE_SHEET_IDS,
    FETCH_CRON_SCHEDULE: process.env.FETCH_CRON_SCHEDULE,
    SHEETS_UPDATE_CRON_SCHEDULE: process.env.SHEETS_UPDATE_CRON_SCHEDULE,
});

export default env;
