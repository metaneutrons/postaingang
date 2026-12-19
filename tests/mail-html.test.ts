import { describe, expect, it } from "vitest";
import { htmlToMarkdown } from "../src/server/mail-html";

describe("htmlToMarkdown", () => {
  it("drops style sheets, scripts and the document title", () => {
    const markdown = htmlToMarkdown(
      `<html><head><title>Dossier</title><style>@font-face { font-family: 'Marianne'; } body { width: 100%; }</style>` +
        `<meta charset="utf-8"><link rel="stylesheet" href="x.css"></head>` +
        `<body><style>.darkmode { color: #fff; }</style><p>Bonjour,</p><script>track()</script>` +
        `<noscript>Enable JavaScript</noscript><template><p>Row</p></template></body></html>`,
    );
    expect(markdown.trim()).toBe("Bonjour,");
  });

  it("drops content the sender hides and tracking pixels", () => {
    const markdown = htmlToMarkdown(
      `<div style="display:none;max-height:0;overflow:hidden">Preheader teaser</div>` +
        `<div style="color: red; mso-hide: all">Outlook only</div><span hidden>Hidden</span>` +
        `<p style="visibility: hidden">Invisible</p><p>Your order has shipped.</p>` +
        `<img src="https://t.example.test/open.gif" width="1" height="1" alt="">` +
        `<img src="https://t.example.test/px.gif" style="width:1px;height:1px">` +
        `<img src="https://example.test/logo.png" width="120" height="1" alt="Logo">`,
    );
    expect(markdown).toContain("Your order has shipped.");
    for (const gone of ["Preheader", "Outlook only", "Hidden", "Invisible", "open.gif", "px.gif"]) {
      expect(markdown).not.toContain(gone);
    }
    expect(markdown).toContain("![Logo](https://example.test/logo.png)");
  });

  it("keeps links, lists and the signature delimiter", () => {
    const markdown = htmlToMarkdown(
      `<p>See <a href="https://example.test/a">the guide</a>:</p><ul><li>One</li><li>Two</li></ul>` +
        `<div class="gmail_signature">Alex</div>`,
    );
    expect(markdown).toContain("[the guide](https://example.test/a)");
    expect(markdown).toMatch(/[*-]\s+One/);
    expect(markdown).toContain("-- \nAlex");
  });
});
