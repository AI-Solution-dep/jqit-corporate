import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

/**
 * /margin-info（労働者派遣法第23条第5項の情報提供）は公開済み。
 * 常時の公開が求められるページなので、検索に載ること・フッターから辿れること・数字が埋まっていることを保証する。
 * （公開前は tests/margin-info-unlisted.test.mts が逆の内容を保証していた）
 */
const page = readFileSync("app/margin-info/page.tsx", "utf8");

test("マージン率等の情報提供ページは検索インデックスへの登録を止めない", () => {
  assert.doesNotMatch(page, /robots: \{ index: false/);
});

test("マージン率等の情報提供ページはフッターとサイトマップから辿れる", () => {
  assert.match(readFileSync("lib/site-config.ts", "utf8"), /label: "マージン率等の情報提供", href: "\/margin-info"/);
  assert.match(readFileSync("app/sitemap.ts", "utf8"), /\$\{base\}\/margin-info`/);
});

test("マージン率等の情報提供ページに空欄（〇〇）を残さない", () => {
  assert.doesNotMatch(page, /〇〇/);
});

// 年度ごとの更新で、料金・賃金だけ直してマージン率を直し忘れるのを防ぐ
test("マージン率は、掲載している料金と賃金の平均額から計算した値と一致する", () => {
  const yen = (label: string) =>
    Number(page.match(new RegExp(`${label}[^"]*", v: "([\\d,]+)円"`))?.[1].replaceAll(",", ""));
  const price = yen("料金の額の平均額");
  const wage = yen("賃金の額の平均額");
  assert.ok(price > wage && wage > 0, "料金と賃金の平均額を読み取れる");
  assert.equal(page.match(/k: "マージン率", v: "([\d.]+)％"/)?.[1], (((price - wage) / price) * 100).toFixed(1));
});
