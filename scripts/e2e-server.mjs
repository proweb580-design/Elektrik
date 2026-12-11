// E2E only: started by pglite-server (which sets DATABASE_URL). Applies the schema, then runs the production server.
import { execFileSync, spawn } from "node:child_process";

execFileSync(process.execPath, ["scripts/migrate.mjs"], { stdio: "inherit" });
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", process.argv[2] ?? "3100"], { stdio: "inherit" });
next.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill(signal));
