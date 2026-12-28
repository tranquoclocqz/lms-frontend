"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useLoginWithGoogleMutation,
  type GoogleLoginPayload,
} from "@/lib/redux/authApi";
import { ProductUpLogo } from "@/components/ProductUpLogo";
import { persistAuthSession } from "@/lib/auth/session";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleIdClient = {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select: boolean;
    context: "signin";
    ux_mode: "popup";
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type: "standard";
      size: "large";
      theme: "outline";
      text: "signin_with";
      shape: "rectangular";
      logo_alignment: "left";
    },
  ) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdClient;
      };
    };
  }
}

function getRedirectTarget() {
  const target = new URLSearchParams(window.location.search).get("next");

  if (target?.startsWith("/") && !target.startsWith("//")) {
    return target;
  }

  return "/";
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;

    if (data && typeof data === "object" && "message" in data) {
      return String(data.message);
    }

    if (data && typeof data === "object" && "error" in data) {
      return String(data.error);
    }

    if (data && typeof data === "object" && "data" in data) {
      const details = data.data;

      if (details && typeof details === "object" && "error" in details) {
        return String(details.error);
      }
    }
  }

  return "Đăng nhập Google thất bại. Vui lòng thử lại.";
}

export function GoogleLoginPage() {
  const router = useRouter();
  const googleButtonContainer = useRef<HTMLDivElement>(null);
  const [loginWithGoogle, { isLoading }] = useLoginWithGoogleMutation();
  const [scriptReady, setScriptReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const clientId = process.env.NEXT_PUBLIC_OAUTH_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!scriptReady) {
      return;
    }

    const googleId = window.google?.accounts?.id;

    if (!clientId || !googleId || !googleButtonContainer.current) {
      return;
    }

    googleId.initialize({
      client_id: clientId,
      callback: (response) => {
        if (!response.credential) {
          setErrorMessage("Google không trả về ID token.");
          return;
        }

        const payload: GoogleLoginPayload = {
          token: response.credential,
          provider: "google",
          redirect: "/",
        };

        void loginWithGoogle(payload)
          .unwrap()
          .then((session) => {
            persistAuthSession(session);
            router.replace(getRedirectTarget());
          })
          .catch((error: unknown) => {
            setErrorMessage(getErrorMessage(error));
          });
      },
      auto_select: false,
      context: "signin",
      ux_mode: "popup",
    });

    googleButtonContainer.current.replaceChildren();
    googleId.renderButton(googleButtonContainer.current, {
      type: "standard",
      size: "large",
      theme: "outline",
      text: "signin_with",
      shape: "rectangular",
      logo_alignment: "left",
    });
  }, [clientId, loginWithGoogle, router, scriptReady]);

  function handleGoogleLogin() {
    if (!clientId) {
      setErrorMessage(
        "Thiếu cấu hình NEXT_PUBLIC_OAUTH_GOOGLE_CLIENT_ID.",
      );
      return;
    }
    const googleButton =
      googleButtonContainer.current?.querySelector<HTMLElement>(
        '[role="button"]',
      );

    if (!googleButton) {
      setErrorMessage("Google OAuth chưa sẵn sàng. Vui lòng thử lại.");
      return;
    }
    setErrorMessage("");
    googleButton.click();
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() =>
          setErrorMessage("Không thể tải dịch vụ đăng nhập Google.")
        }
      />
      <main className="grid min-h-screen flex-1 bg-white lg:grid-cols-[55fr_45fr]">
        <section className="flex flex-col bg-lavender px-6 py-6 sm:px-10 lg:px-20 lg:py-14">
          <ProductUpLogo />
          <div className="my-auto py-10 lg:py-16">
            <p
              lang="en"
              className="font-display text-[34px] font-extrabold leading-[1.12] tracking-[-0.045em] text-ink sm:text-5xl xl:text-[60px]"
            >
              Think Beyond Design.
              <br />
              Build Better Products.
            </p>
            <p className="mt-5 max-w-lg text-base leading-7 text-body sm:text-lg sm:leading-8">
              Học Figma, tư duy UI/UX và quy trình Product Design theo cách sản
              phẩm thật được làm ra.
            </p>
          </div>
        </section>

        <section className="flex items-start justify-center px-6 py-12 sm:px-10 lg:items-center">
          <div className="w-full max-w-[400px]">
            <h1 className="font-display text-[30px] font-extrabold tracking-[-0.035em] text-ink">
              Chào mừng bạn quay lại
            </h1>
            <p className="mb-8 mt-3 text-[15px] leading-7 text-body">
              Đăng nhập bằng tài khoản Google bạn đã dùng khi đăng ký khoá học.
            </p>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-line bg-white px-5 text-[15px] font-semibold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0a11 11 0 0 0-9.85 6.05l3.69 2.84C6.71 6.29 9.14 4.36 12 4.36Z"
              />
            </svg>
            {isLoading ? "Đang đăng nhập..." : "Tiếp tục với Google"}
          </button>

          <div
            ref={googleButtonContainer}
            aria-hidden="true"
            className="hidden"
          />

          {errorMessage ? (
            <p
              className="mt-4 text-center text-sm text-red-600"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}
          </div>
        </section>
      </main>
    </>
  );
}
