import TurndownService from "turndown";

const turndown = new TurndownService({ codeBlockStyle: "fenced", headingStyle: "atx" });
// Elements without text for the reader. Turndown keeps the text of every element it has no rule for, so the
// style sheets of newsletters and notification mails, their scripts and the document title ended up in the
// ticket as CSS and code.
turndown.remove(["head", "title", "style", "script", "noscript", "template", "meta", "link"]);
// Content the sender hides: the preheader of a newsletter (a teaser for the inbox list, hidden in the body) and
// blocks for other mail clients. Only inline styles and the hidden attribute count; class-based rules are not
// evaluated.
const hidden = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|mso-hide\s*:\s*all)\b/i;
turndown.addRule("hidden", {
  filter: (node) =>
    node.nodeType === 1 &&
    (node.hasAttribute("hidden") || hidden.test(node.getAttribute("style") ?? "")),
  replacement: () => "",
});
// Tracking pixels: images of at most 1 by 1 pixel by their attributes or inline style.
const tiny = (value: string | null) => value !== null && /^\s*[01](?:px)?\s*$/i.test(value);
const styleSize = (style: string, name: string) =>
  new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*[01](?:px)?\\s*(?:;|$)`, "i").test(style);
turndown.addRule("pixel", {
  filter: (node) => {
    if (node.nodeName !== "IMG") return false;
    const style = node.getAttribute("style") ?? "";
    return (
      (tiny(node.getAttribute("width")) || styleSize(style, "width")) &&
      (tiny(node.getAttribute("height")) || styleSize(style, "height"))
    );
  },
  replacement: () => "",
});
// Signature blocks marked by Gmail and Outlook get the standard "-- "
// delimiter, so the extraction treats them like a plain-text signature.
turndown.addRule("signature", {
  filter: (node) =>
    node.nodeName === "DIV" &&
    (/\bgmail_signature\b/.test(node.getAttribute("class") ?? "") ||
      node.getAttribute("id") === "Signature"),
  replacement: (content) => `\n\n-- \n${content}\n`,
});
// HTML keeps lists, links and code better than the derived text part;
// quoted history becomes "> " lines that the extraction recognises.
export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html);
}
