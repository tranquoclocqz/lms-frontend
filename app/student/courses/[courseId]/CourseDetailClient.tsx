"use client";

import { StudentShell } from "@/components/StudentShell";
import Forbidden from "@/components/Forbidden";
import { getTotalDuration } from "@/lib/course-marketplace";
import { splitSectionTitle } from "@/lib/section-title";
import type { CourseLesson, StudentCourse } from "@/typing";
import Link from "next/link";
import type { SVGProps } from "react";
import { useState } from "react";

export default function CourseDetailPage({
  course,
  loading,
  error = "",
}: {
  course: StudentCourse | null;
  loading: boolean;
  error?: string;
}) {
  const [expandedOverrides, setExpandedOverrides] = useState<
    Record<string, boolean>
  >({});

  if (loading) {
    return (
      <StudentShell fullBleed>
        <div role="status" aria-label="Đang tải khoá học">
          <div className="bg-ink">
            <div className="mx-auto grid max-w-[1360px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-10 lg:py-16">
              <div className="self-center">
                <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
                <div className="mt-5 h-12 w-4/5 animate-pulse rounded-lg bg-white/10" />
                <div className="mt-5 h-4 w-3/5 animate-pulse rounded bg-white/10" />
              </div>
              <div className="aspect-video animate-pulse rounded-3xl bg-white/10" />
            </div>
          </div>
          <div className="mx-auto max-w-[1360px] space-y-3 px-4 py-12 sm:px-6 lg:px-10">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-[72px] animate-pulse rounded-2xl bg-lavender" />
            ))}
          </div>
        </div>
      </StudentShell>
    );
  }

  if (error || !course) {
    return (
      <StudentShell>
        <Forbidden title="Chưa mở được khoá học này">
          {error || "Không thể tải khoá học này."}
        </Forbidden>
        <p className="mt-6 text-center">
          <Link href="/" className="text-[15px] font-semibold text-brand hover:underline">
            Về khoá học của tôi
          </Link>
        </p>
      </StudentShell>
    );
  }

  const lessons = course.lessons || [];
  const sections = groupLessonsBySection(lessons);
  const firstLesson = sections[0]?.items[0]?.lesson;
  const outcomes = course.meta_data?.outcome || [];
  const summary = course.shortDescription || course.description;

  return (
    <StudentShell fullBleed>
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1360px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-16 lg:px-10 lg:py-16">
          <div className="min-w-0">
            <nav aria-label="Đường dẫn" className="text-sm text-white/65">
              <Link href="/" className="transition hover:text-white">
                Khoá học của tôi
              </Link>
              <span className="px-2" aria-hidden="true">/</span>
              <span className="text-white">{course.title}</span>
            </nav>
            <h1 className="mt-5 text-balance font-display text-[36px] font-extrabold leading-[1.1] tracking-[-0.04em] sm:text-5xl lg:text-[56px]">
              {course.title}
            </h1>
            {summary ? (
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
                {summary}
              </p>
            ) : null}
          </div>

          <div className="rounded-3xl bg-white p-2.5 text-ink">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-lavender">
              {course.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={course.thumbnailUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="p-3.5 pt-5">
              <p className="text-sm text-body">
                {sections.length} module, {lessons.length} bài học.{" "}
                {getTotalDuration(lessons)}.
              </p>
              {firstLesson ? (
                <Link
                  href={`/learn/${course._id}/${firstLesson.id}`}
                  className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-white transition hover:bg-brand"
                >
                  Bắt đầu học <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pb-20 sm:px-6 lg:px-10 lg:pb-28">
        {outcomes.length > 0 ? (
          <section className="grid gap-6 border-b border-line py-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16 lg:py-16">
            <h2 className="font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em]">
              Bạn sẽ học được gì
            </h2>
            <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {outcomes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-6 text-ink">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="grid gap-6 pt-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16 lg:pt-16">
          <div>
            <h2 className="font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em]">
              Nội dung khoá học
            </h2>
            <p className="mt-2 text-[15px] text-body">
              {sections.length} module, {lessons.length} bài học
            </p>
          </div>

          {sections.length === 0 ? (
            <p className="rounded-2xl border border-line bg-white px-6 py-12 text-center text-body">
              Bài học đang được cập nhật.
            </p>
          ) : (
            <div className="space-y-3">
              {sections.map((section, sectionIndex) => {
                const isExpanded =
                  expandedOverrides[section.id] ?? sectionIndex < 2;
                const lessonsId = `section-lessons-${section.id}`;
                const { label, name } = splitSectionTitle(section.title);

                return (
                  <section
                    key={section.id}
                    className="overflow-hidden rounded-2xl border border-line bg-white"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={lessonsId}
                        onClick={() =>
                          setExpandedOverrides((current) => ({
                            ...current,
                            [section.id]: !isExpanded,
                          }))
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-lavender/60 focus-visible:-outline-offset-2 sm:px-6"
                      >
                        <span className="min-w-0">
                          {label ? (
                            <span className="block text-[13px] font-semibold text-brand">
                              {label}
                            </span>
                          ) : null}
                          <span className="mt-0.5 block text-base font-semibold text-ink">
                            {name}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3 text-sm text-body">
                          {section.items.length} bài
                          <ChevronDownIcon
                            className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          />
                        </span>
                      </button>
                    </h3>
                    {isExpanded ? (
                      <ol id={lessonsId} className="border-t border-line p-2">
                        {section.items.map(({ lesson }, index) => (
                          <li key={lesson.id ?? `${section.id}-${lesson.order}`}>
                            <Link
                              href={`/learn/${course._id}/${lesson.id}`}
                              className="group flex items-center gap-4 rounded-xl px-3 py-3 transition hover:bg-lavender focus-visible:-outline-offset-2 sm:px-4"
                            >
                              <span className="w-6 shrink-0 text-sm font-medium tabular-nums text-muted">
                                {index + 1}
                              </span>
                              <span className="min-w-0 flex-1 text-[15px] leading-6 text-ink">
                                {lesson.title}
                              </span>
                              <span className="shrink-0 text-sm font-semibold text-brand">
                                Học
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </StudentShell>
  );
}

function groupLessonsBySection(lessons: CourseLesson[]) {
  const sections = new Map<
    string,
    {
      id: string;
      title: string;
      sortOrder: number;
      firstIndex: number;
      items: Array<{ lesson: CourseLesson; index: number }>;
    }
  >();

  lessons.forEach((lesson, index) => {
    const sectionId =
      lesson.section?.id ?? lesson.lesson_section_id ?? "unsectioned";
    const id = String(sectionId);
    const section = sections.get(id);

    if (section) {
      section.items.push({ lesson, index });
      return;
    }

    sections.set(id, {
      id,
      title: lesson.section?.title || (id === "unsectioned" ? "Bài học" : `Section ${id}`),
      sortOrder: lesson.section?.sort_order ?? Number.MAX_SAFE_INTEGER,
      firstIndex: index,
      items: [{ lesson, index }],
    });
  });

  return [...sections.values()]
    .map((section) => ({
      ...section,
      items: section.items.sort(
        (a, b) => a.lesson.order - b.lesson.order || a.index - b.index,
      ),
    }))
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.firstIndex - b.firstIndex,
    );
}

function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  );
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}
