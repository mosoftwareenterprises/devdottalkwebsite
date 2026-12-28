import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";
import { renderTemplate } from "../../../helpers/nunjucks.js";
import { mockEvents, mockSessions } from "../../../fixtures/data.js";

const locationPagesFromMay2026 = [
  "2026-may-location-info.md",
  "2026-june-location-info.md",
  "2026-july-location-info.md",
  "2027-january-location-info.md",
  "2027-february-location-info.md",
  "2027-march-location-info.md",
  "2027-april-location-info.md",
  "2027-may-location-info.md",
  "2027-june-location-info.md",
  "2027-july-location-info.md",
  "2027-september-location-info.md",
  "2027-october-location-info.md",
  "2027-november-location-info.md",
  "2027-december-location-info.md",
];

describe("location pages from May 2026 onward", () => {
  it("states that October 2026 attendees agree to the linked policies", () => {
    const pagePath = join(
      process.cwd(),
      "src",
      "features",
      "events",
      "locations",
      "2026-october-location-info.md"
    );
    const content = readFileSync(pagePath, "utf8");

    expect(content).toContain(
      "By attending this event, you agree to our [Privacy Policy](/privacy-policy.html)"
    );
    expect(content).toContain("[Code of Conduct](/code-of-conduct.html).");
  });

  describe("2027 location page lineups", () => {
    const pages = locationPagesFromMay2026.filter((page) =>
      page.startsWith("2027-")
    );

    it.each(pages)("%s renders the event's sessions in order", (page) => {
      const event = { ...mockEvents[0], id: 33, sessionIDs: [998, 999] };
      const html = renderTemplate(`features/events/locations/${page}`, {
        eventId: 33,
        events: {
          all: [event],
          findById: (id) => (id === event.id ? event : null),
        },
        sessions: { allEvents: mockSessions },
      });

      expect(html).toContain("Fictional Frameworks: Not Your Regular Stack");
      expect(html).toContain("Testing Quantum Debugging Techniques");
      expect(
        html.indexOf("Fictional Frameworks: Not Your Regular Stack")
      ).toBeLessThan(html.indexOf("Testing Quantum Debugging Techniques"));
      expect(html).not.toContain("Containerized Testing: Isolation Strategies");
      expect(html).not.toContain("Session not found.");
    });

    it.each(pages)("%s handles an empty event lineup", (page) => {
      const event = { ...mockEvents[0], id: 33, sessionIDs: [] };
      const html = renderTemplate(`features/events/locations/${page}`, {
        eventId: 33,
        events: {
          all: [event],
          findById: (id) => (id === event.id ? event : null),
        },
        sessions: { allEvents: mockSessions },
      });

      expect(html).toContain("Speaker details coming soon.");
      expect(html).not.toContain('class="event-speaker-card"');
    });
  });

  it("support rendering at least two speaker sessions", () => {
    for (const pageFile of locationPagesFromMay2026) {
      const pagePath = join(
        process.cwd(),
        "src",
        "features",
        "events",
        "locations",
        pageFile
      );
      const content = readFileSync(pagePath, "utf8");

      const speakerSessionCallCount = (
        content.match(/\{\{\s*speakerSession\(/g) || []
      ).length;
      const usesSessionLoop = content.includes(
        "{% for sessionId in currentEvent.sessionIDs %}"
      );

      expect(
        speakerSessionCallCount >= 2 || usesSessionLoop,
        `${pageFile} should include at least two speakerSession blocks or loop over sessionIDs`
      ).toBe(true);
    }
  });
});
