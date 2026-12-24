// 労働者派遣法第23条第5項の情報提供ページ。数字と内容は山下さん（派遣事業の担当）の2026-12-24の回答。
// 残りの 〇〇（実績の集計時点・相談窓口・更新日）を埋め終わるまで公開前ゲート（noindex・ナビ／フッター／サイトマップに載せない）を外さない。
// 公開時はフッターの Company にリンクを足し、tests/margin-info-unlisted.test.mts を反転させる。
// 項目と書き方の根拠：厚生労働省「労働者派遣事業関係業務取扱要領」第4の4「事業所ごとの情報提供」。
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  ...createPageMetadata({
    title: "マージン率等の情報提供",
    description: "労働者派遣法第23条第5項に基づく、株式会社JQITの派遣労働者数、派遣先事業所数、派遣料金と賃金の平均額、マージン率、労使協定、キャリア形成支援制度などの情報です。",
    path: "/margin-info",
  }),
  robots: { index: false, follow: false },
};

type Row = { k: string; v: string };

const sections: { title: string; rows: Row[]; note?: string }[] = [
  {
    title: "対象の事業所",
    rows: [
      { k: "事業所", v: "本社" },
      { k: "所在地", v: siteConfig.address },
      { k: "許可番号", v: "派13-318536" },
      // 年度が終わる前に出すので、いつまでの実績かを併記する（要領：時点がわかるようにする）
      { k: "対象期間", v: "2026年度（2026年4月〜2027年3月）\n※年度の途中のため、〇〇年〇月〇日までの実績です。" },
    ],
  },
  {
    title: "派遣の実績",
    rows: [
      { k: "派遣労働者数（2026年6月1日時点）", v: "2名" },
      { k: "派遣先事業所数（2026年6月1日時点）", v: "2事業所" },
      { k: "労働者派遣に関する料金の額の平均額（1人1日8時間あたり）", v: "33,721円" },
      { k: "派遣労働者の賃金の額の平均額（1人1日8時間あたり）", v: "28,980円" },
      { k: "マージン率", v: "14.1％" },
    ],
    note: "マージン率は、派遣料金の平均額から派遣労働者の賃金の平均額を差し引いた額を、派遣料金の平均額で割った割合です。マージンには、派遣労働者の雇用主として負担する社会保険料・労働保険料のほか、教育訓練費、福利厚生費、募集や営業にかかる費用などの諸経費が含まれます。",
  },
  {
    title: "労使協定（労働者派遣法第30条の4第1項）",
    rows: [
      { k: "労使協定の締結", v: "締結しています" },
      { k: "協定の対象となる派遣労働者の範囲", v: "当社従業員のうち派遣労働者として業務に従事する者" },
      { k: "協定の有効期間の終期", v: "2027年3月31日" },
    ],
  },
  {
    title: "キャリア形成支援制度",
    rows: [
      { k: "教育訓練", v: "新入社員研修、セキュリティ研修、技術勉強会、資格取得支援などを実施しています。" },
      { k: "キャリアコンサルティングの相談窓口", v: "〇〇（窓口の名前と連絡先）" },
    ],
  },
  {
    title: "その他",
    rows: [{ k: "福利厚生", v: "関東ITソフトウェア健康保険組合に加入しており、福利厚生施設を利用することができます。" }],
  },
];

export default function MarginInfoPage() {
  return (
    <>
      <PageHeader title="マージン率等の情報提供" en="Margin Rate" />
      <section className="bg-paper pb-24 pt-14 min-[720px]:pt-16">
        <Container className="max-w-[860px]">
          <FadeIn>
            <p className="text-[15px] leading-[2.1] text-body">
              労働者派遣事業の適正な運営の確保及び派遣労働者の保護等に関する法律（労働者派遣法）第23条第5項に基づき、労働者派遣事業を行う事業所ごとの情報を提供します。
            </p>
          </FadeIn>

          {sections.map((s) => (
            <FadeIn key={s.title} className="mt-12">
              <h2 className="border-b border-ink pb-4 palt text-[19px] font-bold tracking-[-0.01em] text-ink min-[720px]:text-[21px]">
                {s.title}
              </h2>
              <dl>
                {s.rows.map((row) => (
                  <div
                    key={row.k}
                    className="grid grid-cols-1 items-baseline gap-2 border-b border-line px-2 py-5 min-[720px]:grid-cols-[280px_1fr] min-[720px]:gap-6"
                  >
                    <dt className="text-[13px] leading-[1.8] text-muted">{row.k}</dt>
                    <dd className="whitespace-pre-line text-[15px] leading-[1.9] text-ink">{row.v}</dd>
                  </div>
                ))}
              </dl>
              {s.note && <p className="mt-5 text-[13.5px] leading-[2] text-body">{s.note}</p>}
            </FadeIn>
          ))}

          <FadeIn className="mt-16 border-t border-ink pt-8 text-right">
            <p className="font-mono text-[12px] tracking-[0.08em] text-muted">〇〇年〇月〇日 更新</p>
            <p className="mt-3 text-[15px] font-bold text-ink">{siteConfig.name}</p>
          </FadeIn>
        </Container>
      </section>
    </>
  );
}
