"use client";

import Link from "next/link";
import type { SVGProps } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { StudentShell } from "@/components/StudentShell";
import Loading from "@/components/Loading";
import { splitSectionTitle } from "@/lib/section-title";
import { useGetCourseByIdQuery, useGetLessonsQuery } from "@/lib/redux/coursesApi";
import type { StudentCourse } from "@/typing";
import { HlsLessonVideo } from "./HlsLessonVideo";
import { getDurationString } from "@/lib/course-marketplace";
import Forbidden from "@/components/Forbidden";

export default function LearningPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const [courseId, setCourseId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [course, setCourse] = useState<StudentCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessChecked, setAccessChecked] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [sectionExpandedOverrides, setSectionExpandedOverrides] = useState<
    Record<string, boolean>
  >({});
  const teacherMode = false;
  const {
    data: lessonsResponse,
    isLoading: isLessonsLoading,
    isError: isLessonsError,
  } = useGetLessonsQuery(courseId, { skip: !courseId });
  const { data: courseInfo } = useGetCourseByIdQuery(courseId, {
    skip: !courseId,
  });
  const videoFrameRef = useRef<HTMLDivElement>(null);
  const [videoRatio, setVideoRatio] = useState(16 / 9);

  useEffect(() => {
    let mounted = true;

    async function resolveParamsAndFetch() {
      const resolvedParams = await params;

      if (!mounted) {
        return;
      }

      setCourseId(resolvedParams.courseId);
      setLessonId(resolvedParams.lessonId);
      setCourse({ _id: resolvedParams.courseId, title: "", lessons: [] });
      setError("");
      setLoading(false);
    }

    void resolveParamsAndFetch();

    return () => {
      mounted = false;
    };
  }, [params]);

  useEffect(() => {
    if (!courseId || teacherMode) {
      return;
    }

    let mounted = true;

    async function fetchEnrollmentStatus() {
      try {
        setAccessChecked(false);

        if (mounted) {
          setIsEnrolled(true);
        }
      } catch (enrollmentError) {
        console.error(enrollmentError);

        if (mounted) {
          setIsEnrolled(false);
        }
      } finally {
        if (mounted) {
          setAccessChecked(true);
        }
      }
    }

    void fetchEnrollmentStatus();

    return () => {
      mounted = false;
    };
  }, [courseId, teacherMode]);

  const lessonSections = useMemo(
    () => {
      const sections = new Map<
        string,
        {
          id: string;
          title: string;
          sortOrder: number;
          firstIndex: number;
          items: Array<{
            id: number | string;
            title: string;
            description: string;
            videoSource: "local";
            videoUrl: string;
            duration: string;
            isFreePreview: boolean;
            order: number;
            firstIndex: number;
          }>;
        }
      >();

      lessonsResponse?.data?.forEach((lesson, index) => {
        const sectionId =
          lesson.section?.id ?? lesson.lesson_section_id ?? "unsectioned";
        const id = String(sectionId);
        const section = sections.get(id);
        const item = {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          videoSource: "local" as const,
          videoUrl: lesson.video_url,
          duration: getDurationString(Number(lesson.duration_seconds) || 0),
          isFreePreview: lesson.is_preview === 1,
          order: lesson.sort_order ?? index + 1,
          firstIndex: index,
        };

        if (section) {
          section.items.push(item);
          return;
        }

        sections.set(id, {
          id,
          title:
            lesson.section?.title ||
            (id === "unsectioned" ? "Bài học" : `Section ${id}`),
          sortOrder: lesson.section?.sort_order ?? Number.MAX_SAFE_INTEGER,
          firstIndex: index,
          items: [item],
        });
      });

      return [...sections.values()]
        .map((section) => ({
          ...section,
          items: section.items.sort(
            (a, b) => a.order - b.order || a.firstIndex - b.firstIndex,
          ),
        }))
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder || a.firstIndex - b.firstIndex,
        );
    },
    [lessonsResponse?.data],
  );
  const lessons = useMemo(
    () => lessonSections.flatMap((section) => section.items),
    [lessonSections],
  );
  const lessonIndex = lessons.findIndex((lesson) => lesson.id === Number(lessonId));
  const fallbackLesson =
    Number.isInteger(lessonIndex) && lessonIndex >= 0
      ? lessons[lessonIndex]
      : undefined;
  const activeLesson = fallbackLesson;
  const hasCourseAccess = teacherMode || isEnrolled;
  const isAccessReady = teacherMode || accessChecked;
  const canWatchActiveLesson = Boolean(
    activeLesson &&
    (teacherMode || hasCourseAccess || Boolean(activeLesson.isFreePreview)),
  );

  const derivedError = useMemo(() => {
    if (error) {
      return error;
    }

    if (!loading && !course) {
      return "Không tìm thấy khóa học";
    }

    if (!isLessonsLoading && isLessonsError) {
      return "Không thể tải bài học";
    }

    if (!loading && !Number.isInteger(lessonIndex)) {
      return "Chỉ mục bài học không hợp lệ";
    }

    if (!loading && lessonIndex < 0) {
      return "Chỉ mục bài học không hợp lệ";
    }

    if (!loading && course && !activeLesson) {
      return "Không tìm thấy bài học";
    }

    return "";
  }, [activeLesson, course, error, isLessonsError, isLessonsLoading, lessonIndex, loading]);

  const isReady = !loading && !isLessonsLoading && isAccessReady && !derivedError;
  const activeLessonId = activeLesson?.id;

  // Khung video lấy đúng tỉ lệ của bài quay để không bị viền đen hai bên.
  useEffect(() => {
    const frame = videoFrameRef.current;

    if (!isReady || !frame) {
      return;
    }

    function syncRatio(event: Event) {
      const video = event.target;

      if (
        video instanceof HTMLVideoElement &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        const ratio = video.videoWidth / video.videoHeight;
        setVideoRatio(Math.min(2, Math.max(4 / 3, ratio)));
      }
    }

    frame.addEventListener("loadedmetadata", syncRatio, true);
    return () => frame.removeEventListener("loadedmetadata", syncRatio, true);
  }, [isReady, activeLessonId]);

  const backHref = courseId ? `/student/courses/${courseId}` : "/";
  const courseTitle = courseInfo?.title || "";

  if (loading || isLessonsLoading || !isAccessReady) {
    return (
      <StudentShell learning={{ backHref, courseTitle }} fullBleed>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loading />
        </div>
      </StudentShell>
    );
  }

  if (derivedError) {
    return (
      <StudentShell learning={{ backHref, courseTitle }}>
        <Forbidden title="Chưa mở được bài học này">{derivedError}</Forbidden>
      </StudentShell>
    );
  }

  const activeSection = lessonSections.find((section) =>
    section.items.some((lesson) => lesson.id === activeLesson?.id),
  );
  const previousLesson = lessons[lessonIndex - 1];
  const nextLesson = lessons[lessonIndex + 1];

  return (
    <StudentShell
      fullBleed
      learning={{
        backHref,
        courseTitle,
        meta: `Bài ${lessonIndex + 1} / ${lessons.length}`,
      }}
    >
      <div
        className={`grid grid-cols-1 ${
          sidebarExpanded
            ? "lg:grid-cols-[minmax(0,1fr)_360px]"
            : "lg:grid-cols-[minmax(0,1fr)_64px]"
        }`}
      >
        <div className="min-w-0 px-0 pb-12 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
          <div
            className="mx-auto"
            style={{ maxWidth: `max(560px, calc((100vh - 210px) * ${videoRatio}))` }}
          >
            <div
              ref={videoFrameRef}
              className="overflow-hidden bg-black sm:rounded-2xl [&_.media-skin]:rounded-none!"
              style={{ aspectRatio: videoRatio }}
            >
              {canWatchActiveLesson && activeLesson?.videoUrl ? (
                <HlsLessonVideo
                  key={activeLesson.id ?? activeLesson.videoUrl}
                  src={activeLesson.videoUrl}
                  lessonId={activeLesson.id}
                  watermark="@id:1"
                />
              ) : canWatchActiveLesson ? (
                <div className="flex h-full items-center justify-center text-center text-sm text-white/70">
                  Bài học này chưa có video.
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-ink px-6 text-center">
                  <LockClosedIcon className="h-7 w-7 text-white/80" />
                  <h2 className="mt-4 text-xl font-semibold text-white">
                    Bài học này đang bị khoá
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/70">
                    Bài học này cần đăng ký khoá học để xem.
                  </p>
                  <Link
                    href={backHref}
                    className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-ink transition hover:bg-brand-soft"
                  >
                    Quay lại trang khoá học
                  </Link>
                </div>
              )}
            </div>

            <div className="px-4 pt-6 sm:px-0">
              <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-10">
                <div className="min-w-0">
                  {activeSection ? (
                    <p className="text-sm font-semibold text-brand">
                      {activeSection.title}
                    </p>
                  ) : null}
                  <h1 className="mt-1.5 text-pretty font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[30px]">
                    {activeLesson?.title}
                  </h1>
                </div>
                <nav aria-label="Chuyển bài" className="flex shrink-0 gap-2.5">
                  {previousLesson ? (
                    <Link
                      href={`/learn/${courseId}/${previousLesson.id}`}
                      title={previousLesson.title}
                      className="inline-flex h-11 items-center rounded-full border border-line bg-white px-5 text-[15px] font-semibold text-ink transition hover:border-ink"
                    >
                      Bài trước
                    </Link>
                  ) : null}
                  {nextLesson ? (
                    <Link
                      href={`/learn/${courseId}/${nextLesson.id}`}
                      title={nextLesson.title}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white transition hover:bg-brand"
                    >
                      Bài tiếp <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </nav>
              </div>
              {activeLesson?.description ? (
                <p className="mt-4 max-w-[70ch] whitespace-pre-line text-base leading-7 text-body">
                  {activeLesson.description}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <aside className="border-t border-line bg-white lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto lg:border-l lg:border-t-0">
          <div
            className={`flex items-center justify-between gap-3 px-5 py-4 lg:sticky lg:top-0 lg:z-10 lg:bg-white ${
              sidebarExpanded ? "" : "lg:justify-center lg:px-0"
            }`}
          >
            <div className={sidebarExpanded ? "" : "lg:hidden"}>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                Nội dung khoá học
              </h2>
              <p className="mt-0.5 text-sm text-body">
                {lessonSections.length} module, {lessons.length} bài học
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarExpanded((previous) => !previous)}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-lavender text-ink transition hover:bg-brand-soft"
              aria-expanded={sidebarExpanded}
              aria-label={
                sidebarExpanded
                  ? "Thu gọn danh sách bài học"
                  : "Mở rộng danh sách bài học"
              }
            >
              <ChevronRightIcon
                className={`h-4 w-4 transition-transform ${
                  sidebarExpanded ? "-rotate-90 lg:rotate-0" : "rotate-90 lg:rotate-180"
                }`}
              />
            </button>
          </div>

          {sidebarExpanded ? (
            <div className="px-3 pb-8">
              {lessonSections.map((section) => {
                const isSectionExpanded =
                  sectionExpandedOverrides[section.id] ??
                  section.id === activeSection?.id;
                const sectionLessonsId = `learning-section-${section.id}`;
                const { label, name } = splitSectionTitle(section.title);

                return (
                  <section key={section.id} className="mb-1">
                    <button
                      type="button"
                      aria-expanded={isSectionExpanded}
                      aria-controls={sectionLessonsId}
                      onClick={() =>
                        setSectionExpandedOverrides((current) => ({
                          ...current,
                          [section.id]: !isSectionExpanded,
                        }))
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-lavender/70 focus-visible:-outline-offset-2"
                    >
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-body">
                          {label ? `${label}, ` : ""}
                          {section.items.length} bài
                        </span>
                        <span className="mt-0.5 block text-[15px] font-semibold leading-5 text-ink">
                          {name}
                        </span>
                      </span>
                      <ChevronRightIcon
                        className={`h-4 w-4 shrink-0 text-body transition-transform ${
                          isSectionExpanded ? "-rotate-90" : "rotate-90"
                        }`}
                      />
                    </button>
                    {isSectionExpanded ? (
                      <ol id={sectionLessonsId} className="pb-2">
                        {section.items.map((lesson) => {
                          const index = lessons.indexOf(lesson);
                          const isActive = index === lessonIndex;
                          const canWatchLesson =
                            teacherMode ||
                            hasCourseAccess ||
                            Boolean(lesson.isFreePreview);

                          return (
                            <li key={lesson.id}>
                              <Link
                                href={`/learn/${course?._id}/${lesson.id ?? index}`}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition focus-visible:-outline-offset-2 ${
                                  isActive ? "bg-lavender" : "hover:bg-lavender/70"
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${
                                    isActive
                                      ? "bg-brand text-white"
                                      : "bg-lavender text-body"
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                <span
                                  className={`min-w-0 flex-1 pt-0.5 text-sm leading-5 ${
                                    isActive
                                      ? "font-semibold text-brand-dark"
                                      : "text-ink"
                                  }`}
                                >
                                  {lesson.title}
                                </span>
                                {!canWatchLesson ? (
                                  <LockClosedIcon className="mt-1 h-4 w-4 shrink-0 text-muted" />
                                ) : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ol>
                    ) : null}
                  </section>
                );
              })}
            </div>
          ) : null}
        </aside>
      </div>
    </StudentShell>
  );
}

function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
    </svg>
  );
}

function LockClosedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V8.25a4.5 4.5 0 1 0-9 0v2.25m-1.5 0h12a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5V12A1.5 1.5 0 0 1 6 10.5Z" />
    </svg>
  );
}
