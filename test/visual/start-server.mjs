import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";

const wrangler = resolve("node_modules/wrangler/bin/wrangler.js");
const persistTo = ".wrangler/visual-state";
const config = "wrangler.visual.toml";

const seedSql = `
DELETE FROM todos;
DELETE FROM users;
INSERT INTO users (id, auth_provider, profile_id, created_at, last_login_at)
VALUES (1, 'discord', 'visual-user', 1700000000000, 1700000000000);
INSERT INTO todos (id, user_id, text, created_at, updated_at, completed_at)
VALUES
  (1, 1, 'Write visual tests', 1700000000000, 1700000000000, NULL),
  (2, 1, 'Ship the migration', 1700000000000, 1700000000000, 1700000000000);
`;

execFileSync(
  process.execPath,
  [
    wrangler,
    "d1",
    "migrations",
    "apply",
    "DB",
    "--local",
    "--config",
    config,
    "--persist-to",
    persistTo,
    "--force",
  ],
  { stdio: "inherit" }
);

execFileSync(
  process.execPath,
  [
    wrangler,
    "d1",
    "execute",
    "DB",
    "--local",
    "--config",
    config,
    "--persist-to",
    persistTo,
    "--command",
    seedSql,
    "--yes",
  ],
  { stdio: "inherit" }
);

const child = spawn(
  "npm",
  ["run", "dev", "--", "--port", "5174", "--strictPort"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      VISUAL_TEST: "1",
    },
  }
);

const stop = (signal) => {
  child.kill(signal);
};

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));
child.on("exit", (code) => process.exit(code ?? 0));
