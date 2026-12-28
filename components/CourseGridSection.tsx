import { CourseCard } from "./CourseCard";
import { CONTACT_ZALO_URL } from "@/lib/contact";
import type { ICourse } from "@/typing/Courses";

/**
 * Bố cục thay đổi theo số khoá học để trang không bị trống:
 * 1 khoá dùng thẻ ngang lớn, từ 2 khoá trở lên dùng lưới 3 cột và
 * lấp ô còn trống ở hàng cuối bằng gợi ý đăng ký thêm.
 */
export default function CourseGridSection({
  courses,
  showNextCourse = true,
}: {
  courses: ICourse[];
  showNextCourse?: boolean;
}) {
  if (courses.length === 1) {
    return (
      <div className="space-y-6">
        <CourseCard course={courses[0]} variant="wide" />
        {showNextCourse ? <NextCourse layout="strip" /> : null}
      </div>
    );
  }

  const emptyCells = (3 - (courses.length % 3)) % 3;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
      {showNextCourse && emptyCells > 0 ? (
        <NextCourse layout={emptyCells === 2 ? "double" : "cell"} />
      ) : null}
    </div>
  );
}

function NextCourse({ layout }: { layout: "strip" | "cell" | "double" }) {
  const isStrip = layout === "strip";

  return (
    <aside
      className={`flex rounded-[20px] bg-lavender ${
        isStrip
          ? "flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8"
          : "flex-col items-start justify-end gap-6 p-7"
      } ${layout === "double" ? "xl:col-span-2" : ""}`}
    >
      <div>
        <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
          Khoá học tiếp theo
        </h2>
        <p className="mt-1.5 max-w-md text-pretty text-[15px] leading-6 text-body">
          Mở rộng lộ trình Product Design của bạn. Khoá học đăng ký thêm sẽ xuất
          hiện tại đây.
        </p>
      </div>
      <a
        href={CONTACT_ZALO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 shrink-0 items-center rounded-full border border-ink/20 bg-white px-5 text-[15px] font-semibold text-ink transition hover:border-ink"
      >
        Tư vấn qua Zalo
      </a>
    </aside>
  );
}
