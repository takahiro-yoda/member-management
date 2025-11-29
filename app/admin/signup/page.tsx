"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { validateSignupPayload } from "@/lib/validators";

const planOptions = ["ソロ", "チーム", "プロ"];

type FormState = {
  name: string;
  businessName: string;
  email: string;
  password: string;
  plan: string;
};

type FormErrors = Partial<Record<keyof FormState | "form" | "success", string>>;

const initialState: FormState = {
  name: "",
  businessName: "",
  email: "",
  password: "",
  plan: planOptions[0],
};

export default function AdminSignupPage() {
  const router = useRouter();
  const [formState, setFormState] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(key: keyof FormState, value: string) {
    setFormState((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateSignupPayload(formState);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      setIsSubmitting(true);
      setErrors({});
      const response = await fetch("/api/admin/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrors(data.errors ?? { form: "登録に失敗しました。" });
        return;
      }

      setErrors({ success: data.message });
      setFormState(initialState);
      setTimeout(() => {
        router.push("/admin/login");
      }, 1200);
    } catch (error) {
      console.error(error);
      setErrors({ form: "通信エラーが発生しました。時間をおいて再度お試しください。" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-10">
      <div className="rounded-3xl border border-amber-100 bg-amber-50/80 p-8 shadow-sm shadow-amber-100/80">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Signup</p>
        <h1 className="mt-3 text-3xl font-semibold text-amber-950">新規アカウント登録</h1>
        <p className="mt-4 text-base text-amber-900/80">
          受託者の人数や案件規模に合わせて柔軟にプランを切り替えられます。無料トライアル中は
          いつでもキャンセル可能です。
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 rounded-3xl border border-zinc-200 bg-white/80 p-10 shadow-lg shadow-zinc-200/70 lg:grid-cols-2"
        noValidate
      >
        {errors.form ? (
          <p className="lg:col-span-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {errors.form}
          </p>
        ) : null}
        {errors.success ? (
          <p className="lg:col-span-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {errors.success}
          </p>
        ) : null}
        <label className="block text-sm font-medium text-zinc-700">
          お名前
          <input
            type="text"
            value={formState.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="山田 太郎"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.name
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
          />
          {errors.name ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.name}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-zinc-700">
          屋号・ビジネス名
          <input
            type="text"
            value={formState.businessName}
            onChange={(event) => updateField("businessName", event.target.value)}
            placeholder="Freelance Ops Studio"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.businessName
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
          />
          {errors.businessName ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.businessName}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-zinc-700">
          メールアドレス
          <input
            type="email"
            value={formState.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="admin@example.com"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.email
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
          />
          {errors.email ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.email}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-zinc-700">
          パスワード
          <input
            type="password"
            value={formState.password}
            onChange={(event) => updateField("password", event.target.value)}
            placeholder="••••••••"
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.password
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
            required
          />
          {errors.password ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.password}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-zinc-700">
          プラン
          <select
            value={formState.plan}
            onChange={(event) => updateField("plan", event.target.value)}
            className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
              errors.plan
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
            }`}
          >
            {planOptions.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </select>
          {errors.plan ? (
            <span className="mt-1 block text-xs text-rose-500">{errors.plan}</span>
          ) : null}
        </label>

        <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-6 text-sm leading-relaxed text-zinc-600">
          <p className="font-semibold text-zinc-900">プランの目安</p>
          <p className="mt-2">
            ソロ：受託者2名まで、契約テンプレ3つ、メール通知。
            <br />
            チーム：受託者10名まで、多段承認、Slack/LINE連携。
            <br />
            プロ：受託者無制限、APIアクセス、BIモジュール。
          </p>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <button
            type="submit"
            className="w-full rounded-2xl bg-gradient-to-r from-zinc-950 to-zinc-800 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/30 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
          >
            {isSubmitting ? "登録処理中..." : "無料トライアルを開始"}
          </button>
          <p className="text-center text-sm text-zinc-500">
            すでにアカウントをお持ちですか？{" "}
            <Link href="/admin/login" className="font-semibold text-zinc-900 underline">
              ログインはこちら
            </Link>
          </p>
        </div>
      </form>
    </section>
  );
}

