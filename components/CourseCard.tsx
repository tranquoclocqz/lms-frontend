import Link from "next/link";
import { ICourse } from "@/typing/Courses";

type CourseCardProps = {
  course: ICourse;
  /** "wide" dùng khi học viên chỉ có một khoá học. */
  variant?: "default" | "wide";
};

export function CourseCard({ course, variant = "default" }: CourseCardProps) {
  const title = course.title?.trim() || "Khoá học";
  const description = course.description?.trim();
  const thumbnailUrl = course.thumbnail_url?.trim();
  const lessonCount = course.total_lessons || 0;
  const isWide = variant === "wide";

  return (
    <Link
      href={`/student/courses/${course.id}`}
      className={`group flex h-full flex-col rounded-[20px] border border-line bg-white p-2.5 transition hover:border-brand/40 hover:shadow-[0_24px_48px_-28px_rgba(23,21,29,0.28)] ${
        isWide ? "lg:flex-row lg:items-center lg:gap-12 lg:rounded-3xl lg:p-3 lg:pr-12" : ""
      }`}
    >
      <div
        className={`relative aspect-video shrink-0 overflow-hidden rounded-[14px] bg-lavender ${
          isWide ? "lg:w-[52%]" : ""
        }`}
      >
        {thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center font-display text-2xl font-extrabold tracking-[-0.03em] text-brand">
            {title}
          </div>
        )}
      </div>

      <div
        className={`flex flex-1 flex-col px-3.5 pb-2.5 pt-5 ${isWide ? "lg:px-0 lg:py-6" : ""}`}
      >
        <h2
          className={`font-display font-extrabold tracking-[-0.03em] text-ink ${
            isWide ? "text-[26px] leading-tight lg:text-[40px]" : "text-[22px] leading-snug"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`mt-2 text-body ${
              isWide
                ? "line-clamp-4 text-[15px] leading-7 lg:mt-4 lg:text-base lg:leading-7"
                : "line-clamp-2 text-sm leading-6"
            }`}
          >
            {description}
          </p>
        ) : null}

        <div
          className={`flex items-center justify-between gap-4 ${
            isWide
              ? "mt-6 lg:mt-8 lg:flex-row-reverse lg:justify-end lg:gap-6"
              : "mt-auto pt-6"
          }`}
        >
          <span className="text-sm font-medium text-body">
            {lessonCount} bài học
          </span>
          <span className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white transition group-hover:bg-brand">
            Vào học
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
