import path from "path";
import { generateSpeakerCardImages } from "../speakers/generate-speaker-card-images.js";
import { generateEventHeroImages } from "./generate-event-hero-images.js";
import { loadSharedJson } from "../site/load-json.js";

export function registerEventImages(eleventyConfig) {
  eleventyConfig.on("eleventy.after", async () => {
    if (process.env.GENERATE_SPEAKER_CARD_IMAGES !== "true") return;

    const sessions = loadSharedJson("sessions.json");
    const events = loadSharedJson("events.json");
    await generateSpeakerCardImages({
      sessions,
      events,
      sourceRoot: path.resolve("src"),
      outputRoot: path.resolve("_site"),
    });
    await generateEventHeroImages({
      sessions,
      events,
      sourceRoot: path.resolve("src"),
      outputRoot: path.resolve("_site"),
    });
  });
}
