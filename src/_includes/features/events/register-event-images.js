import { readFileSync } from "fs";
import path from "path";
import { generateSpeakerCardImages } from "../speakers/generate-speaker-card-images.js";
import { generateEventHeroImages } from "./generate-event-hero-images.js";

export function registerEventImages(eleventyConfig) {
  eleventyConfig.on("eleventy.after", async () => {
    if (process.env.GENERATE_SPEAKER_CARD_IMAGES !== "true") return;

    const sessions = JSON.parse(
      readFileSync("./src/_data/sessions.json", "utf-8")
    );
    const events = JSON.parse(readFileSync("./src/_data/events.json", "utf-8"));
    await generateSpeakerCardImages({
      sessions,
      events,
      sourceRoot: path.resolve("src"),
      outputRoot: path.resolve("src"),
    });
    await generateEventHeroImages({
      sessions,
      events,
      sourceRoot: path.resolve("src"),
      outputRoot: path.resolve("src"),
    });
  });
}
