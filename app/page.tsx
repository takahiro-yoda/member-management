import Link from "next/link";

const adminFeatures = [
  "案件別ダッシュボードとアラート",
  "契約テンプレと電子署名の一元管理",
  "支払予定・源泉徴収自動計算",
];

const contractorFeatures = [
  "簡易タスクボードと納品チェック",
  "モバイル対応の稼働入力フォーム",
  "請求書PDF／入金状況の即時確認",
];

const workflow = [
  {
    title: "01. 契約作成",
    body: "案件テンプレを選択し、条件を編集 → リンク共有 or 受託者のメールに送信。",
  },
  {
    title: "02. 稼働・納品管理",
    body: "タスクとマイルストーンを登録。受託者はログインして進捗・実績を登録。",
  },
  {
    title: "03. 承認・請求",
    body: "ワンタップ承認で請求書生成。源泉徴収込みの支払予定表が自動で更新。",
  },
  {
    title: "04. レポート",
    body: "外注コスト、稼働配分、支払ステータスを可視化して次の委託判断に活かす。",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-zinc-900">
      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-16 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-10 shadow-xl shadow-zinc-200/80">
          <p className="text-sm font-medium tracking-widest text-amber-600">
            Freelance Ops Platform
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl">
            個人事業主が「自分専用の外注管理室」を数分で持てる SaaS
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600">
            LINEとスプレッドシートに散らばった契約・タスク・支払いをひとつに。
            個人が複数の受託者と結ぶ委託契約を、証跡付きでシンプルに管理します。
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/admin/login"
              className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800"
            >
              まずは管理者としてセットアップ
            </Link>
            <Link
              href="/admin/signup"
              className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-900"
            >
              新規アカウント登録
            </Link>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <AuthCard
            role="管理者ログイン"
            description="委託者のダッシュボードへサインイン"
            actionLabel="ログイン"
            secondary="新規アカウント登録"
          />
          <AuthCard
            role="受託者ログイン"
            description="割り当てられたタスクと請求状況を確認"
            actionLabel="ログイン"
            secondary="招待コードを入力"
            accent="from-indigo-500 to-sky-500"
          />
        </section>

        <section className="grid gap-8 rounded-3xl border border-zinc-200 bg-white/80 p-10 lg:grid-cols-2">
          <RoleFeatureColumn title="管理者ができること" features={adminFeatures} />
          <RoleFeatureColumn
            title="受託者ができること"
            features={contractorFeatures}
            accent
          />
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white/70 p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-amber-600">
                Workflow
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-zinc-950">4 ステップで完結</h2>
            </div>
            <div className="flex gap-8 text-sm text-zinc-600">
              <Metric label="承認スピード" value="7日 → 1日" />
              <Metric label="入金遅延" value="10% → 3%" />
            </div>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {workflow.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm shadow-zinc-200/70"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  {item.title}
                </p>
                <p className="mt-4 text-base leading-relaxed text-zinc-700">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-zinc-950 p-10 text-white">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-amber-300">
                Roadmap Preview
              </p>
              <h3 className="mt-3 text-3xl font-semibold">
                次の 12 ヶ月で実装予定のハイライト
              </h3>
              <p className="mt-4 max-w-2xl text-base text-zinc-200">
                多段承認や会計アプリ連携、API・BIモジュールなど、企画書で定義したロードマップを順次リリースします。
              </p>
            </div>
            <ul className="grid gap-4 text-sm">
              <li className="rounded-2xl border border-white/20 px-6 py-4">
                ✅ MVP：契約管理・稼働入力・請求自動化・Slack/LINE通知
              </li>
              <li className="rounded-2xl border border-white/20 px-6 py-4">
                ⚙️ β版：多段承認、会計CSV、権限・監査ログ
              </li>
              <li className="rounded-2xl border border-white/20 px-6 py-4">
                🚀 正式版：API連携、BIダッシュボード、支払自動化
              </li>
            </ul>
          </div>
        </section>
      </main>
      <footer className="border-t border-zinc-200 bg-white/60 py-8 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} Freelance Ops Studio. All rights reserved.
      </footer>
    </div>
  );
}

type RoleFeatureColumnProps = {
  title: string;
  features: string[];
  accent?: boolean;
};

function RoleFeatureColumn({ title, features, accent }: RoleFeatureColumnProps) {
  return (
    <div
      className={`rounded-2xl p-8 ${
        accent ? "bg-gradient-to-br from-indigo-50 to-sky-50" : "bg-white"
      }`}
    >
      <h3 className="text-2xl font-semibold text-zinc-950">{title}</h3>
      <ul className="mt-6 space-y-4 text-zinc-700">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <span className="mt-1 h-2.5 w-2.5 rounded-full bg-zinc-900" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type AuthCardProps = {
  role: string;
  description: string;
  actionLabel: string;
  secondary: string;
  accent?: string;
};

function AuthCard({
  role,
  description,
  actionLabel,
  secondary,
  accent = "from-zinc-900 to-zinc-700",
}: AuthCardProps) {
  return (
    <form className="rounded-3xl border border-zinc-200 bg-white/70 p-8 shadow-sm shadow-zinc-200/70">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-400">{role}</p>
      <h2 className="mt-3 text-2xl font-semibold text-zinc-900">{description}</h2>
      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-zinc-700">
          メールアドレス
          <input
            type="email"
            placeholder="you@example.com"
            className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
            required
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700">
          パスワード / 招待コード
          <input
            type="password"
            placeholder="••••••••"
            className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
            required
          />
        </label>
      </div>
      <button
        type="submit"
        className={`mt-6 w-full rounded-2xl bg-gradient-to-r ${accent} px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/20 transition hover:opacity-90`}
      >
        {actionLabel}
      </button>
      <p className="mt-4 text-center text-sm text-zinc-500">{secondary}</p>
    </form>
  );
}

type MetricProps = {
  label: string;
  value: string;
};

function Metric({ label, value }: MetricProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
      <p>{label}</p>
      <p className="mt-2 text-xl normal-case tracking-normal text-zinc-900">{value}</p>
    </div>
  );
}
