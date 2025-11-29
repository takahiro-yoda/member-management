"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const statusOptions = ["稼働中", "承認待ち", "稼働予定", "休止中"];
const locationOptions = [
  "東京 / リモート",
  "東京 / オフィス",
  "札幌 / ハイブリッド",
  "福岡 / リモート",
  "大阪 / リモート",
  "その他",
];

// 契約形態の選択肢
const contractFormOptions = ["正規", "業務委託契約"];

// 登録されているメンバー（上司候補）
const registeredMembers = [
  "中村 あゆみ",
  "伊藤 直樹",
  "高橋 舞",
  "大森 亮",
  "佐々木 健",
  "山田 太郎",
  "N/A",
];

// 役職リスト（実際のアプリではデータベースやコンテキストから取得）
const jobTitles = ["マネージャー", "シニアエンジニア", "エンジニア", "デザイナー", "PM", "アシスタント"];

export default function ContractorAddPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    role: "",
    jobTitle: "",
    avatar: "",
    status: "稼働中",
    location: "東京 / リモート",
    hourlyRate: "",
    workload: "",
    capacity: "",
    contractForm: "業務委託契約",
    contractType: "",
    term: "",
    paymentCycle: "",
    supervisor: "N/A",
    email: "",
    phone: "",
    address: "",
    postalCode: "",
    photoUrl: "",
    password: "",
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleChange(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      // ファイルサイズチェック（5MB以下）
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, photo: "画像サイズは5MB以下にしてください" }));
        return;
      }

      // 画像形式チェック
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({ ...prev, photo: "画像ファイルを選択してください" }));
        return;
      }

      // プレビュー表示
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
        setFormData((prev) => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  }

  function handleRemovePhoto() {
    setPhotoPreview(null);
    setFormData((prev) => ({ ...prev, photoUrl: "" }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    // バリデーション
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = "名前は必須です";
    }
    if (!formData.role.trim()) {
      newErrors.role = "役割は必須です";
    }
    if (!formData.hourlyRate.trim()) {
      newErrors.hourlyRate = "単価は必須です";
    }
    if (!formData.email.trim()) {
      newErrors.email = "メールアドレスは必須です";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "有効なメールアドレスを入力してください";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "電話番号は必須です";
    }
    if (!formData.password.trim()) {
      newErrors.password = "パスワードは必須です";
    } else if (formData.password.length < 8) {
      newErrors.password = "パスワードは8文字以上にしてください";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      // Firebaseにメンバーを追加
      const response = await fetch("/api/contractors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          password: formData.password, // パスワードはAPIで処理されます
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "保存に失敗しました");
      }

      // 保存後、ダッシュボードに戻る
      router.push("/admin/dashboard");
      router.refresh();
    } catch (error) {
      console.error("保存エラー:", error);
      setErrors({
        form: error instanceof Error ? error.message : "保存に失敗しました。時間をおいて再度お試しください。",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/dashboard"
            className="text-sm font-semibold text-zinc-500 transition hover:text-zinc-900"
          >
            ← ダッシュボードに戻る
          </Link>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950">メンバー / 契約管理 - 新規追加</h1>
          <p className="mt-2 text-base text-zinc-600">新しいメンバーを追加します。</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">顔写真</h2>
          <div className="mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex-shrink-0">
                {photoPreview ? (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="プロフィール写真"
                      className="h-32 w-32 rounded-2xl object-cover border border-zinc-200"
                    />
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1.5 text-white shadow-lg transition hover:bg-rose-600"
                      aria-label="写真を削除"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50">
                    <svg
                      className="h-12 w-12 text-zinc-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">写真をアップロード</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="mt-2 block w-full text-sm text-zinc-600 file:mr-4 file:rounded-2xl file:border-0 file:bg-zinc-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white file:shadow-md file:transition hover:file:bg-zinc-800"
                  />
                  <p className="mt-2 text-xs text-zinc-500">
                    JPG、PNG、GIF形式。最大5MB。推奨サイズ: 400x400px以上
                  </p>
                  {errors.photo ? <span className="mt-1 block text-xs text-rose-500">{errors.photo}</span> : null}
                </label>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">基本情報</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                名前 <span className="text-rose-500">*</span>
              </span>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
                  errors.name
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                    : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
                }`}
                required
              />
              {errors.name ? <span className="mt-1 block text-xs text-rose-500">{errors.name}</span> : null}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                役割 <span className="text-rose-500">*</span>
              </span>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => handleChange("role", e.target.value)}
                className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
                  errors.role
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                    : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
                }`}
                required
              />
              {errors.role ? <span className="mt-1 block text-xs text-rose-500">{errors.role}</span> : null}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">役職</span>
              <select
                value={Array.isArray(formData.jobTitle) && formData.jobTitle.length > 0 ? formData.jobTitle[0] : (formData.jobTitle || "")}
                onChange={(e) => handleChange("jobTitle", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              >
                <option value="">選択してください</option>
                {jobTitles.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">アバター（頭文字）</span>
              <input
                type="text"
                value={formData.avatar}
                onChange={(e) => handleChange("avatar", e.target.value)}
                maxLength={1}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">ステータス</span>
              <select
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">ロケーション</span>
              <select
                value={formData.location}
                onChange={(e) => handleChange("location", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              >
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">契約・単価情報</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                契約形態 <span className="text-rose-500">*</span>
              </span>
              <select
                value={formData.contractForm}
                onChange={(e) => handleChange("contractForm", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
                required
              >
                {contractFormOptions.map((form) => (
                  <option key={form} value={form}>
                    {form}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                時給単価 <span className="text-rose-500">*</span>
              </span>
              <input
                type="text"
                value={formData.hourlyRate}
                onChange={(e) => handleChange("hourlyRate", e.target.value)}
                placeholder="¥6,000"
                className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
                  errors.hourlyRate
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                    : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
                }`}
                required
              />
              {errors.hourlyRate ? (
                <span className="mt-1 block text-xs text-rose-500">{errors.hourlyRate}</span>
              ) : null}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">稼働時間</span>
              <input
                type="text"
                value={formData.workload}
                onChange={(e) => handleChange("workload", e.target.value)}
                placeholder="週 32 時間"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">キャパシティ</span>
              <input
                type="text"
                value={formData.capacity}
                onChange={(e) => handleChange("capacity", e.target.value)}
                placeholder="32h / 週"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">契約タイプ（詳細）</span>
              <input
                type="text"
                value={formData.contractType}
                onChange={(e) => handleChange("contractType", e.target.value)}
                placeholder="デザイン保守、コンテンツ制作など"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">契約期間</span>
              <input
                type="text"
                value={formData.term}
                onChange={(e) => handleChange("term", e.target.value)}
                placeholder="2025/04/01 - 2025/09/30"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">支払サイト</span>
              <input
                type="text"
                value={formData.paymentCycle}
                onChange={(e) => handleChange("paymentCycle", e.target.value)}
                placeholder="月末締め / 翌月 15 日払い"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                担当者（上司） <span className="text-rose-500">*</span>
              </span>
              <select
                value={formData.supervisor}
                onChange={(e) => handleChange("supervisor", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
                required
              >
                {registeredMembers.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">個人情報・ログイン情報</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                メールアドレス（ログイン用） <span className="text-rose-500">*</span>
              </span>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="example@email.com"
                className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
                  errors.email
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                    : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
                }`}
                required
              />
              {errors.email ? <span className="mt-1 block text-xs text-rose-500">{errors.email}</span> : null}
              <p className="mt-1 text-xs text-zinc-500">このメールアドレスがログイン用のアカウントになります</p>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                パスワード <span className="text-rose-500">*</span>
              </span>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="8文字以上"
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
              <p className="mt-1 text-xs text-zinc-500">ログイン用のパスワード（8文字以上）</p>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-zinc-700">
                電話番号 <span className="text-rose-500">*</span>
              </span>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="090-1234-5678"
                className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:ring-2 ${
                  errors.phone
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                    : "border-zinc-200 focus:border-zinc-950 focus:ring-zinc-950/20"
                }`}
                required
              />
              {errors.phone ? <span className="mt-1 block text-xs text-rose-500">{errors.phone}</span> : null}
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-zinc-700">郵便番号</span>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => handleChange("postalCode", e.target.value)}
                placeholder="123-4567"
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm font-medium text-zinc-700">住所</span>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="東京都渋谷区..."
                className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
            </label>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/dashboard"
            className="rounded-2xl border border-zinc-200 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-2xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "保存中..." : "メンバーを追加"}
          </button>
        </div>
      </form>
    </div>
  );
}

