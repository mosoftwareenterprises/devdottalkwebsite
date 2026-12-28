import { describe, expect, it } from "vitest";
import loadVenues from "../../../src/features/venues/eventVenues.js";
import { renderMacro } from "../../helpers/nunjucks.js";

describe("event venue details", () => {
  it("uses an explicit venue key and renders its directions", () => {
    const event = {
      venueKey: " K101 ",
      venueName: "Room K101, Kimmeridge House",
    };
    const venue = loadVenues().findByEvent(event);
    const html = renderMacro(
      "features/venues/partials/venue-details.njk",
      "renderVenueDetails",
      [venue, event]
    );

    expect(venue.key).toBe("k101");
    expect(html).toContain("Kimmeridge House");
    expect(html).toContain("Car park to Kimmeridge house Video");
  });

  it("matches a venue name and falls back for unknown venues", () => {
    const venues = loadVenues();
    expect(
      venues.findByEvent({ venueName: " ROOM PG22, POOLE HOUSE " }).key
    ).toBe("pg22");
    expect(venues.findByEvent({ venueName: "Unknown" })).toBeNull();
    expect(
      renderMacro(
        "features/venues/partials/venue-details.njk",
        "renderVenueDetails",
        [null, {}]
      )
    ).toContain("Venue details for this event will be announced soon.");
  });
});
