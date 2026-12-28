"use client";

import { StudentCourseCatalog } from "@/components/StudentCourseCatalog";
import { useGetCoursesQuery } from "@/lib/redux/coursesApi";

function getCoursesErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;

    if (data && typeof data === "object" && "message" in data) {
      return String(data.message);
    }
  }

  if (error && typeof error === "object" && "error" in error) {
    return String(error.error);
  }

  return "Không thể tải danh sách khóa học. Vui lòng thử lại.";
}

export function HomePageClient() {
  const { data: courses = [], error, isLoading } = useGetCoursesQuery();

  return (
    <StudentCourseCatalog
      courses={courses}
      error={error ? getCoursesErrorMessage(error) : null}
      isLoading={isLoading}
    />
  );
}
