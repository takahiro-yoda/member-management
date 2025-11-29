import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-base font-semibold tracking-tight text-zinc-950">
            Freelance Ops
          </Link>
          <nav className="flex gap-4 text-sm font-medium text-zinc-600">
            <Link href="/admin/login" className="hover:text-zinc-950">
              ログイン
            </Link>
            <Link href="/admin/signup" className="hover:text-zinc-950">
              新規登録
            </Link>
            <Link href="/admin/dashboard" className="hover:text-zinc-950">
              ダッシュボード
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

