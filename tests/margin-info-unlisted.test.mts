import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// 公開前ゲート。数字（〇〇）を埋めて公開するときに、このテストを「公開後の状態」を保証する内容へ反転させる。
test("マージン率等の情報提供ページは、公開まで検索インデックスへの登録を許可しない", () => {
  const source = readFileSync("app/margin-info/page.tsx", "utf8");
  assert.match(source, /robots: \{ index: false, follow: false \}/);
});

test("マージン率等の情報提供ページの入口を、公開までナビ・フッター・サイトマップ・他ページに設けない", () => {
  function checkDirectory(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (path === join("app", "margin-info")) continue;
      if (entry.isDirectory()) checkDirectory(path);
      else if (/\.(tsx?|json)$/.test(path)) {
        assert.doesNotMatch(readFileSync(path, "utf8"), /["'`]\/?(?:https:\/\/www\.jqit\.co\.jp\/)?margin-info(?:["'`/#?])/, `${path} に入口を追加しない`);
      }
    }
  }
  for (const directory of ["app", "components", "lib"]) checkDirectory(directory);
});
