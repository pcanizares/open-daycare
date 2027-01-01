"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { CurrentUser, NavItem } from "@/app/_data_mock";
import {
  CreatePostDialog,
  type CreatePostDraft,
} from "./CreatePostDialog";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  user: CurrentUser;
  nav: NavItem[];
  children: ReactNode;
};

function getActiveHref(pathname: string, nav: NavItem[]): string | null {
  const activeItem = nav.find((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return activeItem?.href ?? null;
}

export function AppShell({ user, nav, children }: AppShellProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCreatePostDialogOpen, setIsCreatePostDialogOpen] = useState(false);
  const [publishedDraft, setPublishedDraft] = useState<CreatePostDraft | null>(
    null,
  );
  const activeHref = getActiveHref(pathname, nav);

  function handleOpenCreatePost() {
    setPublishedDraft(null);
    setIsCreatePostDialogOpen(true);
  }

  function handlePublishCreatePost(draft: CreatePostDraft) {
    setPublishedDraft(draft);
    setIsCreatePostDialogOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <div className="flex min-h-screen bg-[#F6ECDF]">
      <aside className="sticky top-0 hidden h-screen w-[248px] flex-none border-r border-[#ECE0D0] lg:block">
        <Sidebar
          user={user}
          nav={nav}
          activeHref={activeHref}
          onCreatePost={handleOpenCreatePost}
        />
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between border-b border-[#ECE0D0] bg-[#FFFDF9] px-4 py-3 lg:hidden">
          <Link href="/" className="flex items-center gap-[11px]">
            <div className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)]">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            </div>
            <div>
              <div className="font-display text-[16px] font-semibold leading-none text-[#3F362E]">
                OpenDayCare
              </div>
              <div className="mt-[2px] text-[11px] text-[#A89A8B]">
                {user.room}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={isMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F6ECDF] text-[#6E6359]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>

        <main className="lg:h-screen lg:overflow-y-auto">
          {publishedDraft && (
            <div className="px-4 pt-4 sm:px-6 lg:px-10">
              <div
                role="status"
                className="flex items-start justify-between gap-4 rounded-[16px] border border-[#DCEFE0] bg-[#F3FAF4] px-4 py-3"
              >
                <p className="m-0 text-[14px] leading-[1.5] text-[#4E6A53]">
                  <span className="font-extrabold text-[#3E6A4A]">
                    Publicación creada
                  </span>{" "}
                  para {publishedDraft.audienceLabel} ·{" "}
                  {publishedDraft.categoryLabel}. Esta publicación no se guarda
                  porque todavía no hay base de datos.
                </p>
                <button
                  type="button"
                  onClick={() => setPublishedDraft(null)}
                  className="flex-none text-[13px] font-extrabold text-[#5E7A63] hover:underline"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#3F362E]/40"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Menú de navegación"
            className="absolute inset-y-0 left-0 w-[248px] border-r border-[#ECE0D0] bg-[#FFFDF9] shadow-2xl"
          >
            <Sidebar
              user={user}
              nav={nav}
              activeHref={activeHref}
              onNavigate={() => setIsMenuOpen(false)}
              onCreatePost={handleOpenCreatePost}
            />
          </aside>
          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Cerrar menú"
            className="absolute left-[260px] top-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#FFFDF9] text-[#6E6359] shadow-md"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <CreatePostDialog
        open={isCreatePostDialogOpen}
        onClose={() => setIsCreatePostDialogOpen(false)}
        onPublish={handlePublishCreatePost}
      />
    </div>
  );
}
