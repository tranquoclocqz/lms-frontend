import type { ReactNode } from "react";
import { CONTACT_ZALO_URL } from "@/lib/contact";

export default function Forbidden({
  title = "Chưa có khoá học nào",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-line bg-white px-6 py-14 text-center sm:py-20">
      <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[28px]">
        {title}
      </h2>
      <div className="mx-auto mt-3 max-w-md text-[15px] leading-7 text-body">
        {children ||
          "Khoá học sẽ xuất hiện tại đây sau khi được kích hoạt. Nếu bạn đã đăng ký, hãy liên hệ Cô Mai để được hỗ trợ."}
      </div>
      <a
        href={CONTACT_ZALO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-7 inline-flex h-12 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition hover:bg-brand"
      >
        Liên hệ qua Zalo
      </a>
    </section>
  );
}
