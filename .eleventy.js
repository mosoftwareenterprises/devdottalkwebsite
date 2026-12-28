import { registerRendering } from "./src/features/site/register-rendering.js";
import { openSpeakerSlots } from "./src/features/sessions/open-speaker-slots.js";
import { isAllocatedSession } from "./src/features/sessions/allocated-session.js";
import { registerSessionTileImages } from "./src/features/sessions/tile-images.js";
import { registerEventImages } from "./src/features/events/register-event-images.js";
import events from "./src/features/events/events.js";
import sessions from "./src/features/sessions/sessions.js";
import speakers from "./src/features/speakers/speakers.js";
import eventVenues from "./src/features/venues/eventVenues.js";
import build from "./src/features/site/build.js";
import icons from "./src/features/site/icons.js";
import site from "./src/features/site/site.js";

const featureStyles = {
  "src/features/community/bluesky.css": "bluesky.css",
  "src/features/community/supporters.css": "supporters.css",
  "src/features/sessions/speaker-slots.css": "speaker-slots.css",
  "src/features/speakers/speaker-card.css": "speaker-card.css",
  "src/features/speakers/speaker-session.css": "speaker-session.css",
  "src/features/speakers/speakers.css": "speakers.css",
};

export default function (eleventyConfig) {
  eleventyConfig.addGlobalData("events", events);
  eleventyConfig.addGlobalData("sessions", sessions);
  eleventyConfig.addGlobalData("speakers", speakers);
  eleventyConfig.addGlobalData("eventVenues", eventVenues);
  eleventyConfig.addGlobalData("build", build);
  eleventyConfig.addGlobalData("icons", icons);
  eleventyConfig.addGlobalData("site", site);

  eleventyConfig.addLayoutAlias("layout", "features/site/partials/layout.njk");
  eleventyConfig.ignores.add("src/features/**/partials/**");
  eleventyConfig.ignores.add("src/features/events/event-hero/*.html");
  eleventyConfig.addWatchTarget("src/features/events/event-hero/");

  eleventyConfig.addNunjucksFilter("openSpeakerSlots", openSpeakerSlots);
  eleventyConfig.addNunjucksFilter("isAllocatedSession", isAllocatedSession);

  eleventyConfig.addPassthroughCopy({
    "src/features/community/bluesky.js": "bluesky.js",
    "src/features/sessions/speaker-slots.js": "speaker-slots.js",
  });
  eleventyConfig.addPassthroughCopy(featureStyles);
  eleventyConfig.addPassthroughCopy({
    "src/assets/images": "images",
  });
  eleventyConfig.addPassthroughCopy("src/*.jpg");
  eleventyConfig.addPassthroughCopy("src/*.png");
  eleventyConfig.addPassthroughCopy("src/*.svg");
  eleventyConfig.addPassthroughCopy("src/*.ico");
  eleventyConfig.addPassthroughCopy("src/*.css");
  eleventyConfig.addPassthroughCopy("src/staticwebapp.config.json");
  eleventyConfig.addPassthroughCopy("src/site.webmanifest");
  eleventyConfig.addPassthroughCopy("src/robots.txt");

  registerSessionTileImages(eleventyConfig);
  registerEventImages(eleventyConfig);

  registerRendering(eleventyConfig);

  return {
    dir: {
      input: "src",
      includes: "",
      output: "_site",
    },
  };
}
