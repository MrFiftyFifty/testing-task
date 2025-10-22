# Wildberries Tariffs Service

Fetches WB warehouse tariffs hourly, stores in PostgreSQL, syncs to Google Sheets.

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Google Cloud Service Account with Sheets API access

## Google Cloud Setup

1. Create project at [console.cloud.google.com](https://console.cloud.google.com/)
2. Enable **Google Sheets API** in APIs & Services > Library
3. Create **Service Account** in APIs & Services > Credentials
4. Generate **JSON key** for the service account
5. Save key as `google-credentials.json` in project root
6. Share target Google Sheets with service account email as Editor
7. Copy Sheet IDs from URLs: `docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

## Installation

```bash
git clone https://github.com/MrFiftyFifty/testing-task.git
cd testing-task
cp .env.example .env
```

Edit `.env` with your values:

```env
WB_API_TOKEN=your_token_here
GOOGLE_SHEET_IDS=sheet_id_1,sheet_id_2
```

Place `google-credentials.json` in project root.

## Run

```bash
docker compose up --build
```

## Verify

Health check:
```bash
curl http://localhost:5000/health
```

Logs:
```bash
docker compose logs -f app
```

Database:
```bash
docker exec -it postgres psql -U postgres -c "SELECT COUNT(*) FROM wb_tariffs;"
```

Check Google Sheets for `stocks_coefs` tab with sorted data.

## Configuration

`.env` variables:

- `WB_API_TOKEN` - Wildberries API token (required)
- `WB_API_URL` - API endpoint (default set)
- `GOOGLE_CREDENTIALS_PATH` - Path to JSON key (default: ./google-credentials.json)
- `GOOGLE_SHEET_IDS` - Comma-separated sheet IDs (required)
- `FETCH_CRON_SCHEDULE` - Fetch schedule (default: hourly)
- `SHEETS_UPDATE_CRON_SCHEDULE` - Update schedule (default: hourly)
- `POSTGRES_*` - Database config (defaults set)
- `APP_PORT` - HTTP port (default: 5000)

## Troubleshooting

**Sheets update fails:**
- Verify service account has Editor access to sheets
- Check sheet IDs are correct
- Ensure `google-credentials.json` exists

**WB API fails:**
- Verify token is valid
- Check API URL is correct

**Database issues:**
- Check postgres container health: `docker compose ps`
- View logs: `docker compose logs postgres`
