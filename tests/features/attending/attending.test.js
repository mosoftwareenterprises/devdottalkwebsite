import { describe, expect, it } from "vitest";
import { renderTemplate } from "../../helpers/nunjucks.js";

describe("attending page", () => {
  it("renders the agenda and attendee feedback sections", () => {
    const html = renderTemplate("features/attending/attending.njk", {
      comments: [
        {
          commentText: "A welcoming community",
          commenter: "Attendee",
          commentDate: "2026-01-01",
          commentLink: "/",
        },
      ],
    });

    expect(html).toContain('id="typical-agenda"');
    expect(html).toContain("A welcoming community");
  });
});
