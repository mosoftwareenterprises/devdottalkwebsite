import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";

describe("December 2026 event redirect", () => {
  it("retains the previous event's permanent HTML redirect", () => {
    const config = JSON.parse(
      readFileSync("src/staticwebapp.config.json", "utf8")
    );
    const eventRoutes = config.routes.filter(
      (route) => route.route === "/2026-december-location-info.html"
    );

    expect(eventRoutes).toEqual([
      {
        route: "/2026-december-location-info.html",
        redirect: "/2026-december-location-info.html",
        statusCode: 301,
      },
    ]);
  });

  it("permanently redirects the previous event's extensionless URL to its HTML page", () => {
    const config = JSON.parse(
      readFileSync("src/staticwebapp.config.json", "utf8")
    );

    expect(
      config.routes.filter(
        (route) => route.route === "/2026-december-location-info"
      )
    ).toEqual([
      {
        route: "/2026-december-location-info",
        redirect: "/2026-december-location-info.html",
        statusCode: 301,
      },
    ]);
  });
});
