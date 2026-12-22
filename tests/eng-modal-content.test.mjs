import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { ENG_COMPONENTS } from "../lib/workLenses.ts";

const [styles, modal, data] = await Promise.all([
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  readFile(new URL("../components/EngDetailModal.tsx", import.meta.url), "utf8"),
  readFile(new URL("../lib/workLenses.ts", import.meta.url), "utf8"),
]);

test("engineering website call-to-action buttons are fully rounded", () => {
  assert.match(styles, /\.engModalCta\s*\{[^}]*border-radius: var\(--radius-pill\)/);
  assert.match(styles, /\.engModalCta\s*\{[^}]*height: 36px;[^}]*padding: 0 20px;[^}]*font-size: 14px/);
});

test("Warpbnb process assets exist and follow the requested order", async () => {
  const warp = ENG_COMPONENTS.find((item) => item.id === "warpbnb-site");
  assert.equal(warp.href, "https://www.warpbnb.com/");
  assert.equal(warp.thumb, "/warpbnb/thumbs/preview.jpg");
  assert.equal(warp.src, "/warpbnb/thumbs/preview.mp4");
  const [intro, ...media] = warp.content;
  assert.equal(intro.title, "Process breakdown");
  assert.match(intro.body, /^I took Warpbnb from Figma to code with Magicpath and Cursor/);
  const files = [
    "storybook.mp4", "figma-screens.mp4", "icons.png", "rive.mp4",
    "prompt-arch.png", "automation-fail.webp", "voiceover.png", "commercial.png",
  ];
  assert.deepEqual(media.map((block) => block.src), files.map((file) => `/warpbnb/archive/${file}`));
  for (const block of media) {
    assert.ok(block.plainMedia);
    await access(new URL(`../public${block.src}`, import.meta.url));
  }
  assert.match(modal, /<DeferredVideo[^>]*activation="eager" floatingControls/);
  assert.match(styles, /\.engModalBody:has\(> \.engModalMediaSection\)\s*\{\s*gap: 8px/);
  assert.match(styles, /\.engModalProcessSection \+ \.engModalMediaSection\s*\{\s*margin-top: 16px/);
  assert.match(styles, /\.engModalContentSection\.engModalMediaSection\s*\{[^}]*padding-top: 0;[^}]*border-top: 0/);
  assert.match(modal, /className="engModalContentImage"[^>]*alt=\{block.alt\}[^>]*loading="lazy"/);
});

test("engineering details share Product Strategy's right-side panel and close control", () => {
  assert.match(modal, /sysOverlay engDetailOverlay/);
  assert.match(modal, /className="sysOverlayStage"/);
  assert.match(modal, /className="sysOverlaySheet engModal engDetailSheet"/);
  assert.match(modal, /className="sysOverlayClose engDetailClose"/);
  assert.match(styles, /\.engDetailOverlay \.engDetailSheet\s*\{[^}]*height: 100%;[^}]*animation: none;/);
  assert.match(styles, /\.engDetailOverlay \.engDetailSheet\s*\{[^}]*display: block;[^}]*overflow-y: auto/);
  assert.match(styles, /\.engDetailOverlay \.engModalBody\s*\{[^}]*overflow: visible/);
  assert.match(styles, /@media \(min-width: 721px\)[\s\S]*?\.engModalBody\s*\{[^}]*overflow-y: auto;/);
});

test("all engineering cards have a local recording and cover image", async () => {
  for (const item of ENG_COMPONENTS) {
    assert.match(item.thumb, /^\/.*\.(jpg|webp|png)(\?.*)?$/);
    for (const src of new Set([item.src, item.cardVideo ?? item.src])) {
      assert.match(src, /^\/.*\.mp4(\?.*)?$/);
      await access(new URL(`../public${src}`, import.meta.url));
    }
    await access(new URL(`../public${item.thumb}`, import.meta.url));
    assert.equal(item.embedUrl, undefined);
  }
});

test("only the header opens the project, with no embedded sites or hover links", () => {
  const stage = modal.slice(modal.indexOf('className="engModalStage"'), modal.indexOf("{item.body ?"));
  assert.match(stage, /<DeferredVideo[^>]*src=\{item.src\}[^>]*poster=\{item.thumb\}/);
  assert.doesNotMatch(stage, /<a\b|<button|onClick|visitActionLabel/);
  assert.doesNotMatch(modal, /<iframe|Live preview|engModalSiteCue/);
  assert.match(modal, /<header[^]*href=\{visitHref\}\s*target="_blank"[^]*<\/header>/);
  assert.doesNotMatch(modal.slice(modal.indexOf("</header>")), /visitHref/);
});

test("process sections follow the summary and use local text, images and video", () => {
  assert.ok(modal.indexOf("item.content?.map") > modal.indexOf('className="engModalMeta"'));
  assert.match(modal, /block.type === "text"/);
  assert.match(modal, /block.type === "image"/);
  assert.match(modal, /controls playsInline preload="metadata"/);
  for (const item of ENG_COMPONENTS) {
    for (const block of item.content ?? []) {
      assert.ok(["text", "video", "image"].includes(block.type));
      if (block.type !== "text") assert.match(block.src, /^\//);
    }
  }
});

test("Club NYC keeps its five tools and drops Cursor only from its own list", () => {
  const club = ENG_COMPONENTS.find((item) => item.id === "club-nyc");
  assert.deepEqual(club.tools.map((tool) => tool.name), [
    "Claude Code", "Codex", "Higgsfield", "Railway", "Resend API",
  ]);
  const shift = ENG_COMPONENTS.find((item) => item.id === "ds");
  assert.ok(shift.tools.some((tool) => tool.name === "Cursor"));
});

test("engineering stack chips sit below the title, outside the preview", () => {
  const chips = modal.indexOf('className="sysOverlayTags engModalStack"');
  assert.match(modal, /item.tools.map\(\(tool\)/);
  assert.match(modal, /className="engModalToolIcon" src=\{tool.logo\} alt=""/);
  assert.match(modal, /aria-label="Tools used"/);
  assert.doesNotMatch(modal, /item.stack.map/);
  assert.match(modal, /<a href=\{tool.href\} target="_blank" rel="noopener noreferrer"/);
  assert.match(data, /name: "Mobbin MCP",[^}]*href: "https:\/\/mobbin.com\/mcp"/);
  assert.match(data, /name: "Claude Code",[^}]*href: "https:\/\/claude.com\/product\/claude-code"/);
  assert.ok(chips > modal.indexOf('className="engModalTitle"'));
  assert.ok(chips < modal.indexOf('className="engModalBody"'));
  assert.match(modal, /viewBox="0 0 12 12"[\s\S]*?M1\.5 1\.5l9 9M10\.5 1\.5l-9 9/);
});

test("descriptions are uncapped and recordings share the preview radius", () => {
  assert.match(styles, /\.engModalLead\s*\{[^}]*max-width: none/);
  assert.match(styles, /\.engModalContentFigure\s*\{[^}]*border-radius: var\(--radius-md\)/);
  assert.match(styles, /\.engModalStage\s*\{[^}]*border-radius: var\(--radius-md\)/);
});

test("website CTA sits beside the title and descriptions end in one divider", () => {
  const header = modal.slice(modal.indexOf('<header className="engModalHead"'), modal.indexOf('</header>'));
  const summary = modal.slice(modal.indexOf('className="engModalMeta"'), modal.indexOf('item.content?.map'));
  assert.match(header, /engModalTitleRow[\s\S]*engModalCta/);
  assert.doesNotMatch(summary, /engModalCta/);
  assert.match(styles, /\.engModalMeta\s*\{[^}]*border-bottom: 1px solid var\(--color-border\)/);
  assert.match(styles, /\.engModalMeta \+ \.engModalContentSection\s*\{[^}]*border-top: 0/);
});
