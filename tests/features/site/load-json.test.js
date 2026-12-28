import { spawnSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";

it("loads shared JSON independently of the process working directory", () => {
  const originalCwd = process.cwd();
  const loaderUrl = pathToFileURL(
    path.join(originalCwd, "src", "features", "site", "load-json.js")
  ).href;
  const script =
    `import { loadSharedJson } from ${JSON.stringify(loaderUrl)};\n` +
    'const events = loadSharedJson("events.json");\n' +
    'const sessions = loadSharedJson("sessions.json");\n' +
    'process.stdout.write(JSON.stringify({ events: Array.isArray(events), sessions: Array.isArray(sessions) }));\n';

  const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    cwd: path.parse(originalCwd).root,
    encoding: "utf8",
  });

  expect(result.status, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toEqual({
    events: true,
    sessions: true,
  });
});
