import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../app/innovation-grants/portal.module.css", import.meta.url), "utf8");
test("funding uses the solid grant-blue metric treatment", () => {
  assert.match(css, /\.metrics b\)\s*\{[^}]*color: var\(--grant-blue\)/);
});
test("the narrow-screen funding total can use the entire row without splitting digits", () => {
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.metrics \.funding\)\s*\{\s*grid-column: 1 \/ -1/);
  assert.match(css, /\.funding b\)\s*\{\s*white-space: nowrap;\s*font-size: clamp\(/);
});
test("forced colors keep the total readable", () => {
  assert.match(css, /@media \(forced-colors: active\)\s*\{\s*\.home :global\(\.funding b\)\s*\{\s*color: CanvasText/);
});
