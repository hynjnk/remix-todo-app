import { existsSync, readFileSync } from "node:fs";

const fallbackSecret = "visual-test-session-secret";

export function getVisualSessionSecret() {
  if (!existsSync(".dev.vars")) {
    return fallbackSecret;
  }

  const contents = readFileSync(".dev.vars", "utf8");
  const match = contents.match(/^\s*SESSION_SECRET\s*=\s*"?([^"\n\r]+)"?\s*$/m);

  return match?.[1] ?? fallbackSecret;
}
