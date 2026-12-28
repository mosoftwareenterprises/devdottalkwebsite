import { readdirSync } from "node:fs";
import Eleventy from "@11ty/eleventy";
import { describe, expect, it } from "vitest";

describe("Eleventy global data", () => {
  it("keeps JavaScript out of the editable data directory", () => {
    const javascriptFiles = readdirSync("src/_data").filter((file) =>
      /\.(?:[cm]?js)$/.test(file)
    );

    expect(javascriptFiles).toEqual([]);
  });

  it("makes feature and site data available to templates", async () => {
    const eleventy = new Eleventy("src", "_site", { quietMode: true });
    await eleventy.init();
    const data = await eleventy.templateData.getGlobalData();

    expect(data.events.all.length).toBeGreaterThan(0);
    expect(data.events.findById(data.events.all[0].id)).toBeDefined();
    expect(data.sessions.allEvents.length).toBeGreaterThan(0);
    expect(data.sessions.findById(data.sessions.allEvents[0].id)).toBeDefined();
    expect(data.speakers.all.length).toBeGreaterThan(0);
    expect(data.eventVenues.findByKey("k101").name).toBe(
      "Room K101, Kimmeridge House"
    );
    expect(data.site.url).toMatch(/^https?:\/\//);
    expect(data.build.builtAtIso).toBeTruthy();
    expect(data.icons.youtube).toBeTruthy();
  });
});
