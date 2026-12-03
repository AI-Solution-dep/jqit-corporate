import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { processContactSubmission as submit, verifyContactTurnstile } from "../lib/contact-submission.ts";

// 既存のメール配送テストでは検証済みのリクエストを使用する。
function processContactSubmission(...args: Parameters<typeof submit>) {
  const [data, env, send, logger, now] = args;
  return submit(data, env, send, logger, now, async () => true);
}

/**
 * Traceability:
 * MAIL-AUTO-02/07 -> F14-23〜24
 * MAIL-AUTO-06 -> F14-01〜03, F14-25〜27
 * R-CONTACT-04 -> F14-25〜27
 * R-CONTACT-06 -> F14-01〜03
 * R-CONTACT-08 -> F14-25〜26
 */
type EmailPayload = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

function makeFormData(
  overrides: Record<string, string | Blob | undefined> = {},
): FormData {
  const values: Record<string, string | Blob | undefined> = {
    name: "山田 太郎",
    company: "株式会社JQIT",
    email: "taro@example.com",
    tel: "03-1234-5678",
    category: "サービスについて",
    message: "導入について相談したいです",
    privacy: "on",
    // 表示からの経過時間の判定を通すため、十分に古い時刻を入れる
    startedAt: "1",
    ...overrides,
  };
  const formData = new FormData();
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined) formData.append(name, value);
  }
  return formData;
}

const configuredEnv = {
  NODE_ENV: "production",
  RESEND_API_KEY: "re_test_key",
  CONTACT_FROM: "JQIT Web <web@example.com>",
  CONTACT_TO: "fallback@example.com",
  CONTACT_TO_SALES: "sales@example.com",
  CONTACT_TO_RECRUIT: "recruit@example.com",
};

const honeypotValues = [
  { id: "F14-01", value: "https://bot.example", description: "文字列" },
  {
    id: "F14-02",
    value: new Blob(["bot"], { type: "text/plain" }),
    description: "File相当の非文字列",
  },
] as const;

const contactNow = () => new Date("2026-12-03T00:00:00Z");
const tooFastCases = [
  { id: "F14-28", startedAt: undefined, description: "無い" },
  { id: "F14-29", startedAt: "abc", description: "数値でない" },
  { id: "F14-30", startedAt: String(contactNow().getTime() - 1000), description: "表示から1秒" },
  { id: "F14-31", startedAt: String(contactNow().getTime() + 10000), description: "未来" },
] as const;

for (const c of tooFastCases) {
  test(`${c.id}: 表示時刻が${c.description}なら送信せず成功を返す`, async () => {
    const sent: EmailPayload[] = [];
    const logs: unknown[][] = [];
    const result = await processContactSubmission(
      makeFormData({ startedAt: c.startedAt, message: "SECRET_BODY" }),
      configuredEnv,
      async (payload) => {
        sent.push(payload);
      },
      { error: () => {}, log: (...args) => logs.push(args) },
      contactNow,
    );
    assert.deepEqual(result, { status: "success", fieldErrors: {} });
    assert.equal(sent.length, 0);
    // 捨てたことは数えられるように残すが、中身は残さない
    assert.equal(logs.length, 1);
    assert.match(String(logs[0][0]), /too-fast/);
    assert.doesNotMatch(JSON.stringify(logs), /SECRET_BODY/);
  });
}

test("F14-32: 表示から3秒たった送信はメールを送る", async () => {
  const sent: EmailPayload[] = [];
  await processContactSubmission(
    makeFormData({ startedAt: String(contactNow().getTime() - 3000) }),
    configuredEnv,
    async (payload) => {
      sent.push(payload);
    },
    console,
    contactNow,
  );
  assert.equal(sent.length, 2);
});

for (const honeypot of honeypotValues) {
  test(`${honeypot.id}: MAIL-AUTO-06 website が${honeypot.description}なら送信せず成功を返す`, async () => {
    const sent: EmailPayload[] = [];

    const result = await processContactSubmission(
      makeFormData({ website: honeypot.value }),
      configuredEnv,
      async (payload) => {
        sent.push(payload);
      },
    );

    assert.deepEqual(result, { status: "success", fieldErrors: {} });
    assert.deepEqual(sent, []);
  });
}

test("F14-03: MAIL-AUTO-06 無効な FormData は項目別エラーとなり送信しない", async () => {
  const sent: EmailPayload[] = [];

  const result = await processContactSubmission(
    makeFormData({
      name: "",
      email: "invalid",
      category: "unknown",
      message: "",
      privacy: undefined,
    }),
    configuredEnv,
    async (payload) => {
      sent.push(payload);
    },
  );

  assert.deepEqual(result, {
    status: "error",
    fieldErrors: {
      name: "お名前を入力してください",
      email: "メールアドレスの形式が正しくありません",
      category: "お問い合わせ種別を選択してください",
      message: "お問い合わせ内容を入力してください",
      privacy: "プライバシーポリシーへの同意が必要です",
    },
  });
  assert.deepEqual(sent, []);
});

const productionMissingConfigCases = [
  {
    id: "F14-25",
    description: "APIキーなし",
    env: {
      NODE_ENV: "production",
      CONTACT_TO_SALES: "sales@example.com",
    },
  },
  {
    id: "F14-26",
    description: "宛先なし",
    env: { NODE_ENV: "production", RESEND_API_KEY: "re_test_key" },
  },
] as const;

for (const missing of productionMissingConfigCases) {
  test(`${missing.id}: MAIL-AUTO-06 本番${missing.description}はPIIを記録せず電話案内エラーを返す`, async () => {
    const sent: EmailPayload[] = [];
    const errors: unknown[][] = [];
    const logs: unknown[][] = [];

    const result = await processContactSubmission(
      makeFormData({
        name: "NAME_CONFIG_SECRET",
        email: "config-secret@example.com",
        message: "MESSAGE_CONFIG_SECRET",
      }),
      missing.env,
      async (payload) => {
        sent.push(payload);
      },
      {
        error: (...args) => errors.push(args),
        log: (...args) => logs.push(args),
      },
    );

    assert.deepEqual(result, {
      status: "error",
      fieldErrors: {},
      formError:
        "現在フォームを利用できません。お手数ですが TEL 03-5577-6105（平日 10:00 - 19:00）までご連絡ください。",
    });
    assert.deepEqual({ sent, logs, errors }, {
      sent: [],
      logs: [],
      errors: [[
        "[contact] RESEND_API_KEY/CONTACT_TO が未設定のため送信できません（内容は記録していません）",
      ]],
    });
    assert.equal(
      JSON.stringify({ errors, logs }).includes("CONFIG_SECRET"),
      false,
    );
  });
}

test("F14-27: MAIL-AUTO-06 非本番の設定不足は固定ログ1件で送信を省略し成功を返す", async () => {
  const sent: EmailPayload[] = [];
  const errors: unknown[][] = [];
  const logs: unknown[][] = [];

  const result = await processContactSubmission(
    makeFormData({
      name: "NAME_DEV_SECRET",
      email: "dev-secret@example.com",
      message: "MESSAGE_DEV_SECRET",
    }),
    { NODE_ENV: "development" },
    async (payload) => {
      sent.push(payload);
    },
    {
      error: (...args) => errors.push(args),
      log: (...args) => logs.push(args),
    },
  );

  assert.deepEqual(result, { status: "success", fieldErrors: {} });
  assert.deepEqual({ sent, errors, logs }, {
    sent: [],
    errors: [],
    logs: [["[contact] メール未接続のため送信を省略しました"]],
  });
  assert.equal(
    JSON.stringify({ errors, logs }).includes("DEV_SECRET"),
    false,
  );
});

test("F14-23: MAIL-AUTO-07 CONTACT_FROM 未設定なら2通とも既定送信元を使う", async () => {
  const sent: EmailPayload[] = [];

  await processContactSubmission(
    makeFormData(),
    { ...configuredEnv, CONTACT_FROM: undefined },
    async (payload) => {
      sent.push(payload);
    },
  );

  assert.deepEqual(
    sent.map(({ from }) => from),
    [
      "JQIT Corporate <onboarding@resend.dev>",
      "JQIT Corporate <onboarding@resend.dev>",
    ],
  );
});

test("F14-24: MAIL-AUTO-02 受付メールの会社情報は siteConfig の各フィールドを参照する", () => {
  const source = readFileSync("lib/contact-submission.ts", "utf8");
  const requiredReferences = [
    "siteConfig.name",
    "siteConfig.addressLines",
    "siteConfig.tel",
    "siteConfig.businessHours",
    "siteConfig.url",
  ];

  assert.deepEqual(
    requiredReferences.filter((reference) => !source.includes(reference)),
    [],
  );
  assert.doesNotMatch(
    source,
    /〒101-0047 東京都千代田区内神田1-4-13|THE GATE Otemachi 3階|03-5577-6105|https:\/\/www\.jqit\.co\.jp/,
  );
});

test("同じURLだけの3項目はメールを送らず、通常の参考URLは通す", async () => {
  for (const url of ["https://example.org/contact", ":https://example.org/contact:"]) {
    const sent: EmailPayload[] = [];
    const result = await processContactSubmission(makeFormData({ name: url, company: url, message: url }), configuredEnv, async m => { sent.push(m); });
    assert.equal(result.status, "error");
    assert.equal(sent.length, 0);
  }
  const sent: EmailPayload[] = [];
  const result = await processContactSubmission(makeFormData({ message: "Please review https://example.org/contact" }), configuredEnv, async m => { sent.push(m); });
  assert.equal(result.status, "success");
  assert.equal(sent.length, 2);
});

test("Turnstile未検証時は2通とも送信しない", async () => {
  const sent: EmailPayload[] = [];
  const result = await submit(makeFormData(), configuredEnv, async m => { sent.push(m); });
  assert.equal(result.status, "error");
  assert.equal(sent.length, 0);
});

test("Turnstileは問い合わせ用の成功応答のみ受理する", async () => {
  const env = { TURNSTILE_SECRET_KEY: "test" };
  for (const [success, action, expected] of [[true, "contact", true], [false, "contact", false], [true, "other", false]] as const) {
    assert.equal(await verifyContactTurnstile("token", env, async (url, init) => {
      assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
      assert.equal(init?.method, "POST");
      assert.equal((init?.body as URLSearchParams).get("response"), "token");
      return Response.json({ success, action });
    }), expected);
  }
  assert.equal(await verifyContactTurnstile("token", env, async () => { throw new Error(); }), false);
});
