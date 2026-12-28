import { createHash } from "crypto";
import { existsSync, mkdirSync } from "fs";
import path from "path";
import sharp from "sharp";
import { loadSharedJson } from "../site/load-json.js";

const TILE_CACHE_DIR = ".tilecache";
const TILE_CROP_FRACTION = 0.5;

function getTileCropFilename(srcPath) {
  const hash = createHash("md5")
    .update(`${srcPath}|${TILE_CROP_FRACTION}`)
    .digest("hex")
    .slice(0, 10);
  const ext = path.extname(srcPath).toLowerCase().replace(".", "");
  return `tile-${hash}.${ext}`;
}

function getSourceImagePath(srcPath) {
  const normalizedPath = srcPath.replace(/^\//, "");
  const imageRelativePath = normalizedPath.startsWith("images/")
    ? path.join("assets", normalizedPath)
    : normalizedPath;
  return path.join("src", imageRelativePath);
}

export function registerSessionTileImages(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ [TILE_CACHE_DIR]: "images/cropped" });

  eleventyConfig.on("eleventy.before", async () => {
    const sessions = loadSharedJson("sessions.json");
    const tilePaths = [
      ...new Set(
        sessions
          .flatMap((s) => [
            s.firstSpeakerTileImageLocation,
            s.secondSpeakerTileImageLocation,
          ])
          .filter(Boolean)
      ),
    ];

    if (!existsSync(TILE_CACHE_DIR)) {
      mkdirSync(TILE_CACHE_DIR, { recursive: true });
    }

    for (const tilePath of tilePaths) {
      const filename = getTileCropFilename(tilePath);
      const outputPath = path.join(TILE_CACHE_DIR, filename);
      if (!existsSync(outputPath)) {
        const srcFilePath = getSourceImagePath(tilePath);
        const metadata = await sharp(srcFilePath).metadata();
        const cropWidth = Math.round(metadata.width * TILE_CROP_FRACTION);
        const cropLeft = Math.round((metadata.width - cropWidth) / 2);
        await sharp(srcFilePath)
          .extract({
            left: cropLeft,
            top: 0,
            width: cropWidth,
            height: metadata.height,
          })
          .toFile(outputPath);
      }
    }
  });

  eleventyConfig.addNunjucksGlobal("tileImagePath", (srcPath) => {
    if (!srcPath) return "";
    return `/images/cropped/${getTileCropFilename(srcPath)}`;
  });
}
