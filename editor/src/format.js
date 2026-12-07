import Turndown from "turndown";
import { gfm } from "turndown-plugin-gfm";
import MarkdownIt from "markdown-it";
export const md = new MarkdownIt({ html: true, breaks: false, linkify: true });
const td = new Turndown({
  headingStyle: "atx", codeBlockStyle: "fenced",
  blankReplacement: (_content, node) => node.nodeName === "P"
    ? "\n\n" + "<br>\n".repeat(node.querySelectorAll("br").length || 1) + "\n"
    : (node.isBlock ? "\n\n" : ""),
});
td.use(gfm);
// Keep cell colors, merged cells and paragraph structure when saving tables.
td.addRule("tableHTML", {
  filter: "table",
  replacement: (_content, node) => "\n\n" + node.outerHTML + "\n\n",
});
// Tiptap wraps each list item's text in a paragraph. Keep simple lists tight.
td.addRule("listParagraph", {
  filter: (node) => node.nodeName === "P" && node.parentNode.nodeName === "LI" &&
    Array.from(node.parentNode.children).filter(child => child.nodeName === "P").length === 1,
  replacement: (content) => content,
});
td.addRule("lineBreak", {
  filter: "br",
  replacement: () => "<br>\n",
});
td.addRule("format", {
  filter: (n) =>
    ["SPAN", "MARK", "U", "FIGURE"].includes(n.nodeName) ||
    n.nodeName === "IMG",
  replacement: (content, node) => node.outerHTML,
});
export function toMarkdown(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const parent of [doc.body, ...doc.querySelectorAll("blockquote")]) {
    let previous = null;
    for (const child of [...parent.children]) {
      if (child.tagName !== "P") { previous = null; continue; }
      if (previous) {
        previous.append(doc.createElement("br"), ...child.childNodes);
        child.remove();
      } else previous = child;
    }
  }
  return td.turndown(doc.body.innerHTML);
}
// Each visible line becomes independently editable, without changing saved Markdown.
export function toEditorHTML(markdown) {
  const doc = new DOMParser().parseFromString(md.render(markdown), "text/html");
  for (const p of [...doc.querySelectorAll("p")]) {
    if (p.closest("li, pre")) continue;
    const breaks = [...p.querySelectorAll("br")];
    if (!breaks.length) continue;
    let range = doc.createRange();
    range.setStart(p, 0);
    for (const br of breaks) {
      range.setEndBefore(br);
      const line = doc.createElement("p");
      line.append(range.cloneContents());
      p.before(line);
      range = doc.createRange();
      range.setStartAfter(br);
    }
    range.setEnd(p, p.childNodes.length);
    const line = doc.createElement("p");
    line.append(range.cloneContents());
    p.replaceWith(line);
  }
  return doc.body.innerHTML;
}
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
