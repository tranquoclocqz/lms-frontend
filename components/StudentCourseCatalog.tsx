"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { StudentShell } from "@/components/StudentShell";
import { useGetMeQuery } from "@/lib/redux/authApi";
import type { ICourse } from "@/typing/Courses";
import CourseGridSection from "./CourseGridSection";
import Forbidden from "./Forbidden";
import Loading from "./Loading";

// Ít khoá học thì ô tìm kiếm chỉ làm rối thanh trên cùng.
const SEARCH_MIN_COURSES = 4;

export function StudentCourseCatalog({
  courses,
  error,
  isLoading,
}: {
  courses: ICourse[];
  error: string | null;
  isLoading: boolean;
}) {
  const [search, setSearch] = useState("");
  const { data: user } = useGetMeQuery(usePathname());
  const query = search.trim().toLocaleLowerCase("vi");
  const visibleCourses = query
    ? courses.filter((course) =>
        `${course.title} ${course.description || ""}`
          .toLocaleLowerCase("vi")
          .includes(query),
      )
    : courses;

  return (
    <StudentShell
      search={
        courses.length >= SEARCH_MIN_COURSES
          ? { value: search, onChange: setSearch, placeholder: "Tìm khoá học" }
          : undefined
      }
    >
      <div className="mb-8 sm:mb-10">
        {user?.name ? (
          <p className="text-[15px] font-medium text-body">
            Xin chào, {user.name}
          </p>
        ) : null}
        <h1 className="mt-2 font-display text-[32px] font-extrabold leading-tight tracking-[-0.04em] text-ink sm:text-[44px]">
          Khoá học của tôi
        </h1>
      </div>

      {isLoading ? (
        <div className="flex min-h-80 items-center justify-center">
          <Loading />
        </div>
      ) : error ? (
        <Forbidden title="Không tải được khoá học">{error}</Forbidden>
      ) : courses.length === 0 ? (
        <Forbidden />
      ) : visibleCourses.length === 0 ? (
        <p className="py-16 text-center text-body">
          Không tìm thấy khoá học phù hợp với “{search.trim()}”.
        </p>
      ) : (
        <CourseGridSection courses={visibleCourses} showNextCourse={!query} />
      )}
    </StudentShell>
  );
}
