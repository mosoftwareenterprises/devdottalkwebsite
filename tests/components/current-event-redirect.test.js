import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";

describe("current event redirect", () => {
  it("has a permanent canonical redirect for the next event page", () => {
    const config = JSON.parse(
      readFileSync("src/staticwebapp.config.json", "utf8")
    );
    const nextEvent = config.routes.find(
      (route) => route.route === "/next-event"
    );
    const eventRoutes = config.routes.filter(
      (route) => route.route === nextEvent.redirect
    );

    expect(eventRoutes).toEqual([
      {
        route: nextEvent.redirect,
        redirect: nextEvent.redirect,
        statusCode: 301,
      },
    ]);
  });

  it("permanently redirects the extensionless event URL to the HTML page", () => {
    const config = JSON.parse(
      readFileSync("src/staticwebapp.config.json", "utf8")
    );
    const nextEvent = config.routes.find(
      (route) => route.route === "/next-event"
    );
    const extensionlessUrl = nextEvent.redirect.replace(/\.html$/, "");

    expect(
      config.routes.filter((route) => route.route === extensionlessUrl)
    ).toEqual([
      {
        route: extensionlessUrl,
        redirect: nextEvent.redirect,
        statusCode: 301,
      },
    ]);
  });
});
