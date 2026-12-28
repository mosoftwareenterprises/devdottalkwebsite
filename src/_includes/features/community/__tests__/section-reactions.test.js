import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { renderTemplate } from "../../../../../tests/helpers/nunjucks.js";

describe("attendee comments section", () => {
  const templatePath = "_includes/features/community/section-reactions.njk";

  it("renders each comment and its metadata from the supplied data", () => {
    const html = renderTemplate(templatePath, {
      comments: [
        {
          commentText: "A great event!",
          commentLink: "https://example.com/first",
          commenter: "Alex Example",
          commentDate: "2026-03-19",
        },
        {
          commentText: "Looking forward to the next one.",
          commentLink: "https://example.com/second",
          commenter: "",
          commentDate: "",
        },
      ],
    });
    const document = new JSDOM(html).window.document;
    const items = document.querySelectorAll(".reactions-list li");

    expect(items).toHaveLength(2);
    expect(items[0].querySelector("blockquote").textContent.trim()).toBe(
      "A great event!"
    );
    expect(items[0].querySelectorAll("br")).toHaveLength(0);
    expect(items[0].querySelector(".reaction-date").textContent).toContain(
      "2026-03-19"
    );
    const attribution = items[0].querySelector(".reaction-attribution");
    expect(attribution).not.toBeNull();
    expect(attribution.querySelector(".reaction-commenter").textContent).toBe(
      "Alex Example"
    );
    expect(attribution.querySelector(".reaction-date").textContent).toContain(
      "2026-03-19"
    );
    expect(items[0].querySelector(".reaction-link").getAttribute("href")).toBe(
      "https://example.com/first"
    );
    expect(items[1].querySelector("blockquote").textContent.trim()).toBe(
      "Looking forward to the next one."
    );
    expect(items[1].querySelector(".reaction-date").textContent.trim()).toBe(
      "-"
    );
    expect(items[1].querySelector(".reaction-link").getAttribute("href")).toBe(
      "https://example.com/second"
    );
  });

  it("orders comments newest first, retaining same-date and undated order", () => {
    const comments = [
      { commentText: "Older", commentDate: "2025-03-27" },
      { commentText: "Undated first", commentDate: "" },
      { commentText: "Newer first", commentDate: "2025-03-28" },
      { commentText: "Newest", commentDate: "2026-01-01" },
      { commentText: "Newer second", commentDate: "2025-03-28" },
      { commentText: "Undated second", commentDate: "" },
    ];
    const html = renderTemplate(templatePath, {
      comments: comments.map((comment) => ({
        commentLink: "https://example.com/comment",
        commenter: "",
        ...comment,
      })),
    });
    const document = new JSDOM(html).window.document;
    const items = [...document.querySelectorAll(".reactions-list li")];

    expect(
      items.map((item) => item.querySelector("blockquote").textContent.trim())
    ).toEqual([
      "Newest",
      "Newer first",
      "Newer second",
      "Older",
      "Undated first",
      "Undated second",
    ]);
  });

  it("shows only the six newest comments after sorting", () => {
    const dates = [
      "2025-01-01",
      "2025-01-08",
      "2025-01-03",
      "2025-01-06",
      "2025-01-02",
      "2025-01-07",
      "2025-01-05",
      "2025-01-04",
    ];
    const html = renderTemplate(templatePath, {
      comments: dates.map((commentDate) => ({
        commentText: commentDate,
        commentDate,
        commenter: "Attendee",
        commentLink: "https://example.com/comment",
      })),
    });
    const document = new JSDOM(html).window.document;
    const datesShown = [...document.querySelectorAll(".reaction-date")].map(
      (element) => element.textContent.trim().replace(/^- /, "")
    );

    expect(datesShown).toEqual([
      "2025-01-08",
      "2025-01-07",
      "2025-01-06",
      "2025-01-05",
      "2025-01-04",
      "2025-01-03",
    ]);
  });

  it("renders no comment items when the data is empty", () => {
    const html = renderTemplate(templatePath, { comments: [] });
    const document = new JSDOM(html).window.document;

    expect(document.querySelectorAll(".reactions-list li")).toHaveLength(0);
  });
});
