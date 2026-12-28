import { spawn } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { JSDOM } from "jsdom";
import { expect, it } from "vitest";

async function waitForOutput(file, expected, child) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Eleventy exited with code ${child.exitCode}`);
    }
    if (existsSync(file) && readFileSync(file, "utf8").includes(expected)) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return false;
}

async function waitForWatch(child, logs) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Eleventy exited with code ${child.exitCode}: ${logs()}`);
    }
    if (logs().includes("WATCH_READY")) return true;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return false;
}

it("refreshes event, session, and speaker data when JSON changes during watch", async () => {
  const root = mkdtempSync(path.join(tmpdir(), "devtalk-watch-"));
  const modules = path.join(root, "node_modules");
  let child;

  try {
    cpSync("src", path.join(root, "src"), { recursive: true });
    cpSync(".eleventy.js", path.join(root, ".eleventy.js"));
    cpSync("package.json", path.join(root, "package.json"));
    symlinkSync(path.resolve("node_modules"), modules, "junction");

    const eventFile = path.join(root, "src", "_data", "events.json");
    const sessionFile = path.join(root, "src", "_data", "sessions.json");
    const events = JSON.parse(readFileSync(eventFile, "utf8"));
    const sessions = JSON.parse(readFileSync(sessionFile, "utf8"));
    const event = events[0];
    const session = sessions.find(
      (item) =>
        item.status === "past" &&
        item.firstSpeakerName &&
        !item.title.startsWith("ALLOCATED")
    );
    const output = path.join(root, "_site", "watch-probe", "index.html");
    writeFileSync(
      path.join(root, "src", "watch-probe.md"),
      "---\ntemplateEngineOverride: njk,md\n---\n" +
        "# Rendering probe\n\n" +
        "![Custom](custom image.png){loading=eager width=120}\n\n" +
        "![Default](default.png)\n\n" +
        "[External](https://example.com) [Local](/attending.html)\n\n" +
        `{{ events.findById(${event.id}).title }}\n\n` +
        `{{ sessions.findById(${session.id}).title }}\n\n` +
        "{% for speaker in speakers.all %}{{ speaker.name }}\n{% endfor %}"
    );
    writeFileSync(
      path.join(root, "watch-runner.js"),
      'import Eleventy from "@11ty/eleventy";\n' +
        'const eleventy = new Eleventy("src/watch-probe.md", "_site");\n' +
        'eleventy.setRunMode("watch");\n' +
        "await eleventy.init();\n" +
        'await eleventy.watch();\nconsole.log("WATCH_READY");\n'
    );

    let logs = "";
    child = spawn(process.execPath, [path.join(root, "watch-runner.js")], {
      cwd: root,
      env: { ...process.env, GENERATE_SPEAKER_CARD_IMAGES: "false" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    child.stdout.on("data", (chunk) => (logs += chunk));
    child.stderr.on("data", (chunk) => (logs += chunk));

    expect(await waitForWatch(child, () => logs), logs).toBe(true);
    expect(await waitForOutput(output, event.title, child), logs).toBe(true);

    const document = new JSDOM(readFileSync(output, "utf8")).window.document;
    expect(document.querySelector("#rendering-probe")).not.toBeNull();
    expect(
      document.querySelector('img[alt="Custom"]').getAttribute("src")
    ).toBe("custom%20image.png");
    expect(
      document.querySelector('img[alt="Custom"]').getAttribute("loading")
    ).toBe("eager");
    expect(
      document.querySelector('img[alt="Custom"]').getAttribute("width")
    ).toBe("120");
    expect(
      document.querySelector('img[alt="Default"]').getAttribute("loading")
    ).toBe("lazy");
    const external = document.querySelector('a[href="https://example.com"]');
    expect(external.getAttribute("target")).toBe("_blank");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(
      document.querySelector('a[href="/attending.html"]').hasAttribute("target")
    ).toBe(false);

    event.title = "Updated event watch marker";
    writeFileSync(eventFile, JSON.stringify(events));
    expect(await waitForOutput(output, event.title, child), logs).toBe(true);

    session.title = "Updated session watch marker";
    session.firstSpeakerName = "Updated Speaker Watch Marker";
    writeFileSync(sessionFile, JSON.stringify(sessions));
    expect(await waitForOutput(output, session.title, child), logs).toBe(true);
    expect(
      await waitForOutput(output, session.firstSpeakerName, child),
      logs
    ).toBe(true);
  } finally {
    if (child && child.exitCode === null) {
      child.kill();
      await once(child, "exit");
    }
    if (existsSync(modules)) unlinkSync(modules);
    rmSync(root, { recursive: true, force: true });
  }
}, 90000);
