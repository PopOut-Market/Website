"use client";

import { useEffect, useState } from "react";
import { panel, trustRead } from "@/lib/supabase/admin-trust";

type Handbook = {
  sourceSha256: string;
  title: string;
  sections: { title: string; paragraphs: string[] }[];
};

export default function HandbookPage() {
  const [guide, setGuide] = useState<Handbook | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    trustRead<Handbook>("handbook", {}, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setGuide(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed)
    return (
      <p role="alert" lang="ko">
        매뉴얼을 불러오지 못했습니다. 로그인과 관리자 권한을 확인해 주세요.
      </p>
    );
  if (!guide)
    return (
      <p role="status" lang="ko">
        매뉴얼을 불러오는 중입니다.
      </p>
    );
  return (
    <article lang="ko" className="space-y-5">
      <h2 className="font-semibold">{guide.title}</h2>
      <p className="break-all text-sm">원본 SHA-256 · {guide.sourceSha256}</p>
      {guide.sections.map((section) => (
        <section key={section.title} className={panel}>
          <h3 className="font-semibold">{section.title}</h3>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
