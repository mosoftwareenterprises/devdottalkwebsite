import markdownItAnchor from "markdown-it-anchor";
import MarkdownIt from "markdown-it";
import { JSDOM } from "jsdom";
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
// Map to store image attributes from markdown extended syntax
const imageAttributesMap = new Map();

function serializeDom(dom) {
  return dom.serialize();
}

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

  const markdownInline = new MarkdownIt({
    html: false,
    linkify: true,
  });

  eleventyConfig.addNunjucksFilter("markdownInline", (value) => {
    if (value === null || value === undefined) {
      return "";
    }
    return markdownInline.renderInline(String(value));
  });

  eleventyConfig.addNunjucksFilter("openSpeakerSlots", openSpeakerSlots);
  eleventyConfig.addNunjucksFilter("isAllocatedSession", isAllocatedSession);

  eleventyConfig.addPassthroughCopy({
    "src/features/community/bluesky.js": "bluesky.js",
    "src/features/community/bluesky.css": "bluesky.css",
    "src/features/community/supporters.css": "supporters.css",
    "src/features/sessions/speaker-slots.js": "speaker-slots.js",
    "src/features/sessions/speaker-slots.css": "speaker-slots.css",
    "src/features/speakers/speaker-card.css": "speaker-card.css",
    "src/features/speakers/speaker-session.css": "speaker-session.css",
    "src/features/speakers/speakers.css": "speakers.css",
  });
  eleventyConfig.addPassthroughCopy("src/images");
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

  eleventyConfig.amendLibrary("md", (mdLib) => {
    // Plugin to encode spaces and extract attributes from markdown image syntax
    function imageProcessingPlugin(md) {
      const originalParse = md.parse.bind(md);
      md.parse = function (src, env) {
        // Extract image extended attributes: ![alt](url){attr=value ...}
        // Store them and replace with a placeholder
        const attrRegex = /!\[([^\]]*)\]\(([^)]+)\)\{([^}]+)\}/g;
        src = src.replace(attrRegex, (match, alt, url, attrString) => {
          // Encode spaces in URL
          const encodedUrl = url.replace(/ /g, "%20");

          // Parse attributes from the string (e.g., "loading=lazy width=100%")
          const attrs = {};
          const attrPairs = attrString.split(/\s+/);
          attrPairs.forEach((pair) => {
            const [key, value] = pair.split("=");
            if (key) {
              attrs[key.trim()] = value ? value.trim() : true;
            }
          });

          // Create a unique key for this image
          const attrKey = `${alt}|${encodedUrl}`;
          imageAttributesMap.set(attrKey, attrs);

          // Return normal markdown image syntax
          return `![${alt}](${encodedUrl})`;
        });

        // Encode spaces in image URLs without extended attributes
        src = src.replace(
          /!\[([^\]]*)\]\(([^)]*\s[^)]*)\)/g,
          (match, alt, url) => {
            return `![${alt}](${url.replace(/ /g, "%20")})`;
          }
        );

        return originalParse(src, env);
      };
    }

    mdLib.use(imageProcessingPlugin);
    mdLib.use(markdownItAnchor);
  });

  // Transform to apply stored attributes to img tags
  eleventyConfig.addTransform(
    "apply-image-attributes",
    (content, outputPath) => {
      if (outputPath.endsWith(".html")) {
        const dom = new JSDOM(content);
        const document = dom.window.document;

        const [...images] = document.getElementsByTagName("img");

        images.forEach((image) => {
          const alt = image.getAttribute("alt");
          const src = image.getAttribute("src");
          const attrKey = `${alt}|${src}`;

          // Check if we have stored attributes for this image
          if (imageAttributesMap.has(attrKey)) {
            const attrs = imageAttributesMap.get(attrKey);

            // Apply each attribute to the img tag
            Object.entries(attrs).forEach(([key, value]) => {
              if (value === true) {
                image.setAttribute(key, "");
              } else {
                image.setAttribute(key, value);
              }
            });
          } else {
            // Default: add lazy loading if no attributes specified
            if (!image.hasAttribute("loading")) {
              image.setAttribute("loading", "lazy");
            }
          }
        });

        return serializeDom(dom);
      } else {
        return content;
      }
    }
  );

  eleventyConfig.addTransform("external-links", (content, outputPath) => {
    if (outputPath.endsWith(".html")) {
      const dom = new JSDOM(content);
      const document = dom.window.document;

      document.querySelectorAll('a[href^="http"]').forEach((link) => {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      });

      return serializeDom(dom);
    } else {
      return content;
    }
  });

  return {
    dir: {
      input: "src",
      includes: "",
      output: "_site",
    },
  };
}
