// 労働者派遣法第23条第5項の情報提供ページ。数字と内容は派遣事業の担当（山下さん）が用意する。
// 毎事業年度（4月〜3月）が終わったら、できるだけ早く前年度分の実績に更新する。労使協定が変わったときはそのつど直す。
// 派遣料金は消費税込み、賃金は本人への総支給額（事業報告書 様式第11号の記載要領と同じ定義）。
// 項目と書き方の根拠：厚生労働省「労働者派遣事業関係業務取扱要領」第4の4「事業所ごとの情報提供」。
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/ui/FadeIn";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = createPageMetadata({
  title: "マージン率等の情報提供",
  description: "労働者派遣法第23条第5項に基づく、株式会社JQITの派遣労働者数、派遣先事業所数、派遣料金と賃金の平均額、マージン率、労使協定、キャリア形成支援制度などの情報です。",
  path: "/margin-info",
});

type Row = { k: string; v: string };

const sections: { title: string; rows: Row[]; note?: string }[] = [
  {
    title: "対象の事業所",
    rows: [
      { k: "事業所", v: "本社" },
      { k: "所在地", v: siteConfig.address },
      { k: "許可番号", v: "派13-318536" },
      // 許可（2026年3月1日付）の直後で前年度の実績が無いため、進行中の年度の実績を、いつまでの分かを添えて出す
      { k: "対象期間", v: "2026年度（2026年4月〜2027年3月）\n※年度の途中のため、2026年7月までの実績です。\n※労働者派遣事業の許可を2026年3月に取得したため、前事業年度（2025年度）の派遣実績はありません。" },
    ],
  },
  {
    title: "派遣の実績",
    rows: [
      { k: "派遣労働者数（2026年6月1日時点）", v: "2名" },
      { k: "派遣先事業所数（2026年6月1日時点）", v: "2事業所" },
      // 担当の集計は税抜き33,721円。事業報告書の定義（消費税込み）にそろえて1.1倍した額
      { k: "労働者派遣に関する料金の額の平均額（1人1日8時間あたり・消費税込み）", v: "37,093円" },
      { k: "派遣労働者の賃金の額の平均額（1人1日8時間あたり）", v: "28,980円" },
      { k: "マージン率", v: "21.9％" },
    ],
    note: "マージン率は、派遣料金の平均額（消費税込み）から派遣労働者の賃金の平均額を差し引いた額を、派遣料金の平均額で割った割合です。マージンには、消費税、派遣労働者の雇用主として負担する社会保険料・労働保険料のほか、教育訓練費、福利厚生費、募集や営業にかかる費用などの諸経費が含まれます。",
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
      { k: "キャリアコンサルティングの相談窓口", v: "人事部（jinji.kanri@jqit.co.jp）" },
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
            <p className="font-mono text-[12px] tracking-[0.08em] text-muted">2026年12月25日 更新</p>
            <p className="mt-3 text-[15px] font-bold text-ink">{siteConfig.name}</p>
          </FadeIn>
        </Container>
      </section>
    </>
  );
}
