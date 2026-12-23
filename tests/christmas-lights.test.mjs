import assert from "node:assert/strict";
import test from "node:test";
import { dragPlug, FEED_X, FEED_Y, plugGeometry, plugPose, SEATED, strand } from "../lib/christmasLights.ts";

const widths = [320, 375, 430, 720, 721, 768, 900, 1024, 1100, 1101, 1440, 1920, 2560];

test("the plug hangs vertically below its hook and swings clear of the portrait", () => {
  for (const width of widths) {
    const geometry = plugGeometry(width);
    const { scale, centerY, drop } = geometry;
    const rest = plugPose(geometry, FEED_X, drop, 0);
    assert.equal(rest.angle, 90);
    assert.equal(rest.height, drop);
    const left = plugPose(geometry, FEED_X - 20, drop, 0);
    const right = plugPose(geometry, FEED_X + 20, drop, 0);
    assert.ok(left.angle > 90 && right.angle < 90);
    assert.ok(left.height < rest.height);
    assert.equal(left.height, right.height);
    const portraitTop = width <= 720 ? 84 : width <= 1100 ? 76 : 134;
    assert.ok(centerY + (rest.height + 30) * scale < portraitTop);
  }
});

test("the plug snaps when the pins reach the socket, including a horizontal swipe", () => {
  for (const width of widths) {
    const geometry = plugGeometry(width);
    const { drop } = geometry;
    const midway = dragPlug(FEED_X + 20, drop, drop);
    const turning = plugPose(geometry, midway.x, midway.y, midway.turn);
    assert.ok(turning.angle > 0 && turning.angle < 90);
    assert.equal(dragPlug(SEATED.x - 9, 5, drop), SEATED);
    assert.equal(dragPlug(10, drop, drop), SEATED);
    const connected = plugPose(geometry, SEATED.x, SEATED.y, SEATED.turn);
    assert.equal(connected.angle, 0);
    assert.equal(connected.height, 0);
  }
});

test("a missed drop or a pull away leaves the plug disconnected", () => {
  for (const width of widths) {
    const { drop } = plugGeometry(width);
    assert.notEqual(dragPlug(SEATED.x - 30, SEATED.y, drop), SEATED);
    assert.ok(dragPlug(0, drop + 30, drop).x < SEATED.x);
    assert.ok(dragPlug(0, -30, drop).x < SEATED.x);
  }
});

test("the wire runs behind Back and the bulbs clear the About controls", () => {
  for (const width of widths) {
    const { hooks, bulbs, plug } = strand(width);
    const feed = width + FEED_X * plug.scale;
    assert.deepEqual(hooks.at(-2), { x: feed, y: FEED_Y });
    assert.ok(bulbs.length >= 8);
    assert.ok(bulbs[0].x > (width <= 1100 ? 120 : 124));
    for (const [i, bulb] of bulbs.entries()) {
      assert.ok(bulb.x > 0 && bulb.x < width);
      if (i) assert.ok(bulb.x - bulbs[i - 1].x >= 18);
      const bottom = bulb.y + 13;
      assert.ok(bottom < 70, `introduction clearance at ${width}px`);
      if (bulb.x > feed) {
        assert.ok(bottom < plug.centerY - 12 * plug.scale, `plug clearance at ${width}px`);
      }
    }
  }
});
