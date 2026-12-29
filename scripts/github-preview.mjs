import { readFile } from "node:fs/promises";

// Print the values for the repository About dialog. Never contact GitHub.
const pkg = new URL("../packages/frame/package.json", import.meta.url);
const { description, homepage, keywords, repository } = JSON.parse(
  await readFile(pkg, "utf8"),
);
const npmOnly = new Set([
  "srrr",
  "toast",
  "snackbar",
  "confirm-dialog",
  "time-picker",
  "react-bottom-sheet",
  "react-modal",
  "snap-points",
  "touch",
  "spring",
  "hero-animation",
  "fade-in",
  "virtual-keyboard",
  "keyboard-avoidance",
]);
const topics = keywords.filter((word) => !npmOnly.has(word));
if (topics.length > 20 || topics.some((word) => !/^[a-z0-9-]{1,50}$/.test(word))) {
  throw new Error("Use up to 20 valid GitHub topics.");
}

console.log(repository.url.replace(/^git\+/, "").replace(/\.git$/, ""));
console.log("\nWebsite\n" + homepage);
console.log("\nDescription\n" + description);
console.log("\nTopics\n" + topics.join(" "));
console.log("\nSocial preview\nassets/github-preview.png");
