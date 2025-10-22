export const REQUEST_TIMEOUT_MS = 30000;
export const RETRY_ATTEMPTS = 3;
export const RETRY_BACKOFF_MS = 1000;

export const DECIMAL_PRECISION = 10;
export const DECIMAL_SCALE = 2;

export const SHEETS_TAB_NAME = "stocks_coefs";
export const SHEETS_HEADER = [
    "Warehouse Name",
    "Warehouse ID",
    "Coefficient",
    "Box Delivery Base",
    "Box Delivery Liter",
    "Box Storage Base",
    "Box Storage Liter",
    "Box Delivery And Storage Expr",
    "Fetched At",
];

export const DEFAULT_APP_PORT = 5000;
export const DEFAULT_CRON_HOURLY = "0 * * * *";
