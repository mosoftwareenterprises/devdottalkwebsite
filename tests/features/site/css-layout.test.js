import fs from "node:fs/promises";
import path from "node:path";
import { expect, it } from "vitest";

it("keeps global CSS at src/styles.css and feature CSS under feature directories", async () => {
  expect(await fs.stat(path.resolve("src/styles.css"))).toBeDefined();
  expect(
    await fs.stat(path.resolve("src/features/speakers/speaker-card.css"))
  ).toBeDefined();
  expect(
    await fs.stat(path.resolve("src/features/sessions/speaker-slots.css"))
  ).toBeDefined();
});

it("does not treat event hero CSS as a public passthrough asset", async () => {
  const config = await fs.readFile(".eleventy.js", "utf8");
  expect(config).not.toContain("event-hero/event-hero.css");
});
