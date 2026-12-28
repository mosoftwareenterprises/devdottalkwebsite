import { describe, expect, it } from "vitest";
import { renderTemplate } from "../../../helpers/nunjucks.js";

describe("home welcome section", () => {
  it("introduces the meetup and links to its recordings", () => {
    const html = renderTemplate("_includes/features/home/section-welcome.njk");

    expect(html).toContain("community-driven monthly meetup");
    expect(html).toContain('href="/youtube"');
  });
});
