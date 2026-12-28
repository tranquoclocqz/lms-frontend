import { redirect } from "next/navigation";

// Danh sách khoá học nằm ở trang chủ; giữ đường dẫn này cho các liên kết cũ.
export default function StudentCoursesPage() {
  redirect("/");
}
