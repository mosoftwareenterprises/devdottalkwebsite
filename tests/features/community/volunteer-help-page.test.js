import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";


describe("volunteer help page", () => {
  it("is hidden from collections and includes key volunteer sections", () => {
    const pagePath = join(process.cwd(), "src", "features/community/volunteer-help.md");
    const content = readFileSync(pagePath, "utf8");

    expect(content).toContain("eleventyExcludeFromCollections: true");
    expect(content).toContain("permalink: volunteer-help.html");

    expect(content).toContain(
      "https://help.luma.com/p/check-in-guests-for-in-person-events"
    );
  });
});
