import http from "http";
import env from "#config/env/env.js";
import knex, { migrate, seed } from "#postgres/knex.js";
import { startSchedulers, stopSchedulers } from "#services/scheduler.js";

console.log("[STARTUP] WB Tariffs Service starting...");
console.log("[STARTUP] Environment validated successfully");

await migrate.latest();
await seed.run();

console.log("[STARTUP] Database ready");

startSchedulers();

const server = http.createServer((req, res) => {
    if (req.url === "/health" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "healthy", timestamp: new Date().toISOString() }));
    } else {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Not found" }));
    }
});

server.listen(env.APP_PORT, () => {
    console.log(`[STARTUP] Health endpoint listening on port ${env.APP_PORT}`);
    console.log("[STARTUP] Service ready");
});

process.on("SIGINT", async () => {
    console.log("[SHUTDOWN] Received SIGINT, shutting down gracefully...");
    stopSchedulers();
    await knex.destroy();
    server.close(() => {
        console.log("[SHUTDOWN] Server closed");
        process.exit(0);
    });
});

process.on("SIGTERM", async () => {
    console.log("[SHUTDOWN] Received SIGTERM, shutting down gracefully...");
    stopSchedulers();
    await knex.destroy();
    server.close(() => {
        console.log("[SHUTDOWN] Server closed");
        process.exit(0);
    });
});
