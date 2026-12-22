import assert from "node:assert/strict";
import test from "node:test";
import { ENG_COMPONENTS } from "../lib/workLenses.ts";

test("Apex F1 shows a recording and links to the playable racing game", () => {
  const apex = ENG_COMPONENTS.find((item) => item.id === "f1-sim");
  assert.equal(apex.title, "Apex F1");
  assert.equal(apex.kind, "3D Racing Game");
  assert.match(apex.body, /^Play the 2026 Chinese Grand Prix/);
  assert.match(apex.content.find((block) => block.id === "apex-process").body, /deterministic race engine/);
  assert.doesNotMatch(JSON.stringify(apex), /APEX F1 Sim|3D Simulation|Watch the Chinese Grand Prix/);
  assert.equal(apex.hrefLabel, "Play Game");
  assert.equal(apex.href, "https://f1-apex-simulator.vercel.app/");
  assert.equal(apex.src, "/f1-sim/thumbs/apex-preview.mp4");
});
