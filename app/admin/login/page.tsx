"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";

import { validateLoginPayload } from "@/lib/validators";

type FormErrors = Partial<Record<"email" | "password" | "form", string>>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateLoginPayload({ email, password });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      setIsSubmitting(true);
      setErrors({});
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrors({ form: "メールアドレスまたはパスワードが違います。" });
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (error) {
      console.error(error);
      setErrors({ form: "ログイン処理に失敗しました。時間をおいて再度お試しください。" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="grid gap-10 rounded-3xl border border-zinc-200 bg-white/70 p-10 shadow-lg shadow-zinc-200/70 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">
          Admin Login
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-zinc-950">管理者ログイン</h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-600">
          契約・タスク・支払いを一元管理するダッシュボードにアクセスします。
          アカウントをお持ちでない場合は、
          <Link href="/admin/signup" className="font-semibold text-zinc-950 underline">
            こちら
          </Link>
          から新規登録してください。
        </p>
        <ul className="mt-6 space-y-3 text-sm text-zinc-600">
          <li>・多段承認や源泉徴収の計算を一か所で確認</li>
          <li>・受託者への最新通知やリマインドを即時送信</li>
          <li>・契約更新時期や支払アラートを自動表示</li>
        </ul>
      </div>
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-3 space-y-5 rounded-3xl border border-zinc-100 bg-white p-8 shadow-inner shadow-zinc-200"
        noValidate
      >
        {errors.form ? (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errors.form}
          </p>
        ) : null}
        <label className="block text-sm font-medium text-zinc-700">
          メールアドレス
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.email
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.email}</span>
          ) : null}
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          パスワード
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.password
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.password}</span>
          ) : null}
        </label>
        <button
          type="submit"
          className="w-full rounded-2xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/30 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "認証中..." : "ログイン"}
        </button>
        <p className="text-center text-sm text-zinc-500">
          パスワードをお忘れの方は{" "}
          <Link href="#" className="font-semibold text-zinc-900 underline">
            リセットリンクを送信
          </Link>
        </p>
      </form>
    </section>
  );
}

