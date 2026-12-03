"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { ContactFormState } from "@/lib/contact";

type Turnstile = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    action: string;
    language: string;
    size: string;
    "refresh-expired": string;
  }) => string;
  remove: (id: string) => void;
};

const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ContactTurnstile({ state }: { state: ContactFormState }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const api = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!ready || !sitekey || !container.current || !api) return;
    // トークンは1回限りのため、送信エラーの後も新しく取得する。
    const id = api.render(container.current, {
      sitekey, action: "contact", language: "ja", size: "flexible", "refresh-expired": "auto",
    });
    return () => api.remove(id);
  }, [ready, state]);

  if (!sitekey) {
    if (process.env.NODE_ENV !== "production") return null;
    return <p role="alert">現在フォームを利用できません。お電話でお問い合わせください。</p>;
  }
  return (
    <div>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)} onError={() => setFailed(true)} />
      <div ref={container} />
      {failed && <p role="alert">スパム対策の確認を読み込めません。ページを再読み込みしてください。</p>}
    </div>
  );
}
