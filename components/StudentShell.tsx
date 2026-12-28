"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import type { ReactNode, SVGProps } from "react";
import { useEffect, useRef, useState } from "react";
import { ProductUpLogo } from "@/components/ProductUpLogo";
import { clearAuthSession } from "@/lib/auth/session";
import { api } from "@/lib/redux/api";
import { useGetMeQuery, useLogoutMutation } from "@/lib/redux/authApi";
import type { AppDispatch } from "@/lib/store";
import type { ShellSearch } from "@/typing";

type StudentShellProps = {
  search?: ShellSearch;
  /** Thông tin bài đang học, hiển thị trên thanh trên cùng của trang học. */
  learning?: { backHref: string; courseTitle?: string; meta?: string };
  /** Bỏ khung giới hạn chiều rộng để trang tự dựng các dải nền toàn màn hình. */
  fullBleed?: boolean;
  children: ReactNode;
};

export function StudentShell({
  search,
  learning,
  fullBleed = false,
  children,
}: StudentShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div
          className={`mx-auto flex h-16 w-full items-center gap-3 px-4 sm:gap-4 sm:px-6 ${
            learning ? "" : "max-w-[1360px] lg:h-[72px] lg:px-10"
          }`}
        >
          {learning ? (
            <Link
              href={learning.backHref}
              aria-label="Quay lại trang khoá học"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition hover:bg-lavender"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </Link>
          ) : null}

          <Link
            href="/"
            aria-label="ProductUp, về trang khoá học của tôi"
            className={learning ? "hidden shrink-0 sm:block" : "shrink-0"}
          >
            <ProductUpLogo />
          </Link>

          {learning?.courseTitle ? (
            <p className="min-w-0 truncate text-sm font-semibold text-ink sm:border-l sm:border-line sm:pl-4">
              {learning.courseTitle}
            </p>
          ) : null}

          <div className="ml-auto flex min-w-0 shrink-0 items-center gap-3 sm:gap-4">
            {learning?.meta ? (
              <span className="hidden text-sm text-body md:inline">
                {learning.meta}
              </span>
            ) : null}
            {search ? (
              <label className="hidden h-[42px] w-[280px] items-center gap-2.5 rounded-full bg-lavender px-4 focus-within:ring-2 focus-within:ring-brand sm:flex">
                <SearchIcon className="h-[18px] w-[18px] shrink-0 text-muted" />
                <input
                  type="search"
                  value={search.value}
                  onChange={(event) => search.onChange(event.target.value)}
                  placeholder={search.placeholder}
                  aria-label={search.placeholder}
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
              </label>
            ) : null}
            <AccountMenu />
          </div>
        </div>
      </header>

      <main
        className={
          fullBleed
            ? "flex-1"
            : "mx-auto w-full max-w-[1360px] flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-10 lg:pb-24 lg:pt-14"
        }
      >
        {children}
      </main>
    </div>
  );
}

function AccountMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [isOpen, setIsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: user } = useGetMeQuery(pathname);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const avatarUrl =
    user?.avatar_url || user?.avatarUrl || user?.avatar || user?.picture;
  const userName =
    typeof user?.name === "string" && user.name.trim()
      ? user.name.trim()
      : "Tài khoản";

  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");

    try {
      await logout().unwrap();
      clearAuthSession();
      dispatch(api.util.resetApiState());
      setIsOpen(false);
      router.replace("/login");
    } catch {
      setLogoutError("Đăng xuất thất bại. Vui lòng thử lại.");
    }
  }

  if (!user) {
    return null;
  }

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setLogoutError("");
          setIsOpen((open) => !open);
        }}
        className="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-brand text-base font-semibold text-white transition hover:opacity-90"
        aria-label="Mở menu tài khoản"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          userName.charAt(0).toLocaleUpperCase()
        )}
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-[0_20px_50px_-20px_rgba(23,21,29,0.25)]"
        >
          <div className="border-b border-line px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{userName}</p>
            <p className="truncate text-xs text-body">{user.email}</p>
          </div>
          {logoutError ? (
            <p role="alert" className="px-3 py-2 text-sm text-rose-600">
              {logoutError}
            </p>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className="mt-1 flex w-full cursor-pointer items-center rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-lavender disabled:cursor-wait disabled:opacity-60"
          >
            {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
    </svg>
  );
}

function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m15 6-6 6 6 6" />
    </svg>
  );
}
