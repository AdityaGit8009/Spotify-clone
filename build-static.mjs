import { copyFile, lstat, mkdir, realpath, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = await realpath(fileURLToPath(new URL(".", import.meta.url)));
const output = join(root, "dist");

// Keep the published file list explicit. Add new public assets here.
const publicFiles = [
  "Spotify/browse.js",
  "Spotify/catalog.js",
  "Spotify/controls.js",
  "Spotify/icons/home.svg",
  "Spotify/icons/youtube.svg",
  "Spotify/images/Agar tum sath ho.jpeg",
  "Spotify/images/Apna mujhe tu laga.jpeg",
  "Spotify/images/Awara hawa ka jhoka hu.jpeg",
  "Spotify/images/Awara shaam hai.jpeg",
  "Spotify/images/Banjaraa.jpeg",
  "Spotify/images/Bol do n jara.jpeg",
  "Spotify/images/Dil meri naa sune.jpeg",
  "Spotify/images/Enna sona.jpeg",
  "Spotify/images/Huaa hai aaj pahli baar.jpeg",
  "Spotify/images/Muskurane ki wajah tum ho.jpeg",
  "Spotify/images/aankh lad jaye.jpeg",
  "Spotify/images/aankho ko teri aadat hai.jpeg",
  "Spotify/images/aanko me aansu leke.jpeg",
  "Spotify/images/baithe baithe.jpeg",
  "Spotify/images/barshat ki dhun.jpeg",
  "Spotify/images/dhal jau main.jpeg",
  "Spotify/images/mera naam tu.jpeg",
  "Spotify/images/mujhe tum achhi lagti ho.jpeg",
  "Spotify/images/nagri ho ayodhya si.jpeg",
  "Spotify/images/tera fetoor.jpeg",
  "Spotify/images/tum hi ho aasiqi 2.jpeg",
  "Spotify/index.html",
  "Spotify/responsive.css",
  "Spotify/script.js",
  "Spotify/song/Chime - Win & Lose  Melodic Dubstep  NCS13 - Copyright Free Music.mp3",
  "Spotify/song/Hush - Models  Dubstep  NCS - Copyright Free Music.mp3",
  "Spotify/style.css",
  "index.html"
];

const existingOutput = await lstat(output).catch((error) => {
  if (error.code === "ENOENT") return null;
  throw error;
});
if (existingOutput && (!existingOutput.isDirectory() || (await realpath(output)) !== output)) {
  throw new Error("Expected dist to be a regular build directory");
}
await rm(output, { recursive: true, force: true });
for (const file of publicFiles) {
  const source = join(root, file);
  if ((await realpath(source)) !== source || !(await lstat(source)).isFile()) {
    throw new Error(`Expected a regular file in the repository: ${file}`);
  }
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
}
