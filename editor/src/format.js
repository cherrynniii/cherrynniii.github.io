import Turndown from "turndown";
import { gfm } from "turndown-plugin-gfm";
import MarkdownIt from "markdown-it";
export const md = new MarkdownIt({ html: true, breaks: false, linkify: true });
const td = new Turndown({ headingStyle: "atx", codeBlockStyle: "fenced" });
td.use(gfm);
td.addRule("format", {
  filter: (n) =>
    ["SPAN", "MARK", "U", "FIGURE"].includes(n.nodeName) ||
    n.nodeName === "IMG",
  replacement: (content, node) => node.outerHTML,
});
export const toMarkdown = (html) => td.turndown(html);
export function localImages(text, baseurl = "") {
  return text
    .replace(
      /\{\{\s*['"](\/assets\/[^'"]+)['"]\s*\|\s*relative_url\s*\}\}/g,
      "$1",
    )
    .replaceAll(baseurl ? baseurl + "/assets/" : "/assets/", "/assets/");
}
export function portableImages(text, baseurl = "") {
  if (!baseurl) return text;
  return text.replace(
    /(["'(])(\/assets\/images\/posts\/[^"')\s]+)(["')])/g,
    (_, a, url, b) => a + `{{ '${url}' | relative_url }}` + b,
  );
}
