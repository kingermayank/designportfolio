import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [engSource, styles] = await Promise.all([
  readFile(new URL("../components/EngDetailModal.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
]);

test("Design Engineering recordings fit the sheet and preserve their aspect ratio", () => {
  assert.match(
    styles,
    /@media \(max-width: 720px\)\s*\{[\s\S]*?\.engModal\s*\{[^}]*height:\s*calc\(100dvh - 24px\);/,
  );
  assert.match(
    styles,
    /\.engModalBody\s*\{[^}]*overflow-x:\s*hidden;[^}]*overflow-y:\s*auto;[^}]*overscroll-behavior:\s*contain;/s,
  );
  assert.match(styles, /\.engModalStage\s*\{[^}]*flex: none;[^}]*width: 100%;/);
  assert.match(styles, /\.engModalMedia\s*\{[^}]*width: 100%;[^}]*height: auto;[^}]*max-height: calc\(100dvh - 13rem\);[^}]*object-fit: contain;/);
});

test("the mobile Product Thinking sheet scrolls and uses a 4px smaller title", () => {
  assert.match(
    styles,
    /\.sysOverlaySheet\s*\{[^}]*overflow-x:\s*hidden;[^}]*overflow-y:\s*auto;[^}]*overscroll-behavior:\s*contain;/s,
  );
  assert.match(
    styles,
    /@media \(max-width: 900px\)\s*\{[\s\S]*?\.sysOverlayHeadline\s*\{[^}]*font-size:\s*28px;[^}]*line-height:\s*32px;/,
  );
});

test("mobile and desktop dialogs share the same non-interactive recording", () => {
  assert.doesNotMatch(engSource, /isNarrow|<iframe|embedUrl|engModalSiteHit/);
  assert.match(engSource, /<DeferredVideo[^>]*className="engModalMedia"[^>]*activation="eager"/);
  assert.match(styles, /\.engModalMedia\s*\{[^}]*pointer-events: none/);
});
