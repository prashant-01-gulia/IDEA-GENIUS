const fs = require("fs");

const htmlPath = "index.html";
const fragmentPath = "code-studio-layout.html";

let html = fs.readFileSync(htmlPath, "utf8");
const fragment = fs.readFileSync(fragmentPath, "utf8").trim();

const startMarker = '<section class="generator" id="code-studio">';
const start = html.indexOf(startMarker);

if (start === -1) {
  throw new Error("Original Code Studio section not found. No changes made.");
}

const end = html.indexOf("</section>", start);

if (end === -1) {
  throw new Error("Closing section tag not found. No changes made.");
}

html =
  html.slice(0, start) +
  fragment +
  html.slice(end + "</section>".length);

fs.writeFileSync(htmlPath, html, "utf8");

console.log("SUCCESS: New AI Code Studio layout integrated.");
