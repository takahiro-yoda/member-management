import { redirect } from "next/navigation";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";

import { auth } from "@/lib/auth";
import { db } from "@/lib/firebase";

import ContractorDirectory from "./contractor-directory";
import JobTitleManager from "./job-title-manager";

const navItems = [
  { label: "ダッシュボード", href: "/admin/dashboard", active: true },
  { label: "メンバー / 契約", href: "#contractors", active: false },
  { label: "支払", href: "#payments", active: false },
  { label: "レポート", href: "#reports", active: false },
];

// metricsは動的に計算されるため、関数として定義
function getMetrics(contractors: any[]) {
  const activeMembers = contractors.filter((c) => c.status === "稼働中").length;
  const pendingApprovals = contractors.filter((c) => c.status === "承認待ち").length;
  
  return [
    { label: "アクティブ人数", value: String(activeMembers), detail: `${activeMembers} 名が稼働中` },
    { label: "支払予定 (今月)", value: "¥1,250,000", detail: `${pendingApprovals} 件が承認待ち` },
    { label: "源泉徴収累計", value: "¥128,000", detail: "レポート出力可能" },
  ];
}

const tasks = [
  {
    title: "契約更新リマインド",
    assignee: "UIデザイナー / 田中さん",
    due: "6/12",
    status: "要確認",
  },
  {
    title: "5月分稼働承認",
    assignee: "コンテンツ編集 / 佐藤さん",
    due: "6/10",
    status: "承認待ち",
  },
  {
    title: "案件キックオフ資料共有",
    assignee: "PMアシスタント / 鈴木さん",
    due: "6/14",
    status: "共有済み",
  },
];

const approvals = [
  {
    title: "業務委託契約 (UI保守)",
    owner: "田中さん",
    due: "6/15",
    note: "法務レビュー完了待ち",
  },
  {
    title: "レート改定通知",
    owner: "佐藤さん",
    due: "6/18",
    note: "経理チェック中",
  },
];

const payouts = [
  {
    label: "今週の支払予定",
    amount: "¥840,000",
    due: "6/14 (金)",
    detail: "5名分 / 2件が承認待ち",
  },
  {
    label: "源泉徴収リマインド",
    amount: "¥112,000",
    due: "6/30 (日)",
    detail: "会計ソフト連携の準備を確認",
  },
];

const activityFeed = [
  {
    time: "09:34",
    title: "請求書アップロード",
    detail: "佐藤さん / 5月分 120h",
    badge: "New",
  },
  {
    time: "08:10",
    title: "契約ドラフト共有",
    detail: "田中さん / デザイン保守",
    badge: "Doc",
  },
  {
    time: "昨日",
    title: "レポート出力",
    detail: "支払実績 CSV を送信済み",
    badge: "Export",
  },
];

const quickActions = [
  { label: "新しい契約を作成", description: "テンプレートから 3 分で作成" },
  { label: "稼働レポートを共有", description: "指定のメンバーに Slack 通知" },
  { label: "支払ステータスを更新", description: "経理と最新状況を同期" },
];

// デフォルトのメンバー（Firebaseから取得できない場合のフォールバック）
const defaultContractors = [
  {
    name: "田中 美咲",
    role: "UIデザイナー",
    avatar: "T",
    status: "稼働中",
    location: "東京 / リモート",
    hourlyRate: "¥6,000",
    workload: "週 32 時間",
    capacity: "32h / 週",
    contractType: "業務委託 / デザイン保守",
    term: "2025/04/01 - 2025/09/30",
    paymentCycle: "月末締め / 翌月 15 日払い",
    pm: "中村 あゆみ",
  },
  {
    name: "佐藤 康介",
    role: "コンテンツ編集",
    avatar: "S",
    status: "承認待ち",
    location: "札幌 / ハイブリッド",
    hourlyRate: "¥4,500",
    workload: "週 24 時間",
    capacity: "24h / 週",
    contractType: "業務委託 / コンテンツ制作",
    term: "2025/05/01 - 2025/10/31",
    paymentCycle: "15 日締め / 月末払い",
    pm: "伊藤 直樹",
  },
  {
    name: "鈴木 大地",
    role: "PMアシスタント",
    avatar: "S",
    status: "稼働予定",
    location: "福岡 / リモート",
    hourlyRate: "¥5,000",
    workload: "週 16 時間",
    capacity: "16h / 週",
    contractType: "準委任 / PMサポート",
    term: "2025/06/15 - 2025/12/15",
    paymentCycle: "月末締め / 翌月末払い",
    pm: "高橋 舞",
  },
  {
    name: "山本 彩",
    role: "バックエンドエンジニア",
    avatar: "Y",
    status: "稼働中",
    location: "大阪 / リモート",
    hourlyRate: "¥7,500",
    workload: "週 28 時間",
    capacity: "28h / 週",
    contractType: "業務委託 / API 開発",
    term: "2025/03/01 - 2025/08/31",
    paymentCycle: "20 日締め / 翌月 5 日払い",
    pm: "大森 亮",
  },
];

async function getContractors() {
  try {
    const contractorsRef = collection(db, "contractors");
    const snapshot = await getDocs(contractorsRef);
    const contractors = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name || "",
        role: data.role || "",
        jobTitle: (() => {
          const jobTitleValue = data.jobTitle;
          if (!jobTitleValue) return [];
          if (Array.isArray(jobTitleValue)) return jobTitleValue.filter((jt: string) => jt && jt !== "N/A");
          return [jobTitleValue].filter((jt: string) => jt && jt !== "N/A");
        })(),
        avatar: data.avatar || (data.name ? data.name.charAt(0) : ""),
        status: data.status || "稼働中",
        location: data.location || "東京 / リモート",
        hourlyRate: data.hourlyRate || "",
        workload: data.workload || "",
        capacity: data.capacity || "",
        contractType: data.contractType || "",
        term: data.term || "",
        paymentCycle: data.paymentCycle || "",
        pm: data.pm || "",
      };
    });
    return contractors.length > 0 ? contractors : defaultContractors;
  } catch (error) {
    console.error("Error fetching contractors from Firestore:", error);
    // エラー時はデフォルトデータを返す（Hydrationエラーを防ぐため）
    return defaultContractors;
  }
}

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  const displayName = session.user.name ?? "管理者";
  const businessName = session.user.businessName ?? "Your Workspace";
  
  // データを取得して構造を統一（Hydrationエラーを防ぐため）
  const contractorsData = await getContractors();
  // データ構造を確実に統一（サーバーとクライアントで同じ形式を保証）
  const contractors = Array.isArray(contractorsData)
    ? contractorsData.map((c: any) => ({
        id: c.id || "",
        name: c.name || "",
        role: c.role || "",
        jobTitle: c.jobTitle ? (Array.isArray(c.jobTitle) ? c.jobTitle : [c.jobTitle].filter((jt: string) => jt && jt !== "N/A")) : [],
        avatar: c.avatar || (c.name ? String(c.name).charAt(0) : ""),
        status: c.status || "稼働中",
        location: c.location || "東京 / リモート",
        hourlyRate: c.hourlyRate || "",
        workload: c.workload || "",
        capacity: c.capacity || "",
        contractType: c.contractType || "",
        term: c.term || "",
        paymentCycle: c.paymentCycle || "",
        pm: c.pm || "",
      }))
    : defaultContractors;

  return (
    <div className="space-y-10">
      {/* ヘッダーセクション */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">
            {displayName} さん、おかえりなさい！
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            {businessName} の外注管理サマリー。承認・支払・契約の最新状況を一元管理できます。
          </p>
        </div>
        <Link
          href="/admin/dashboard/contractors/add"
          className="inline-flex items-center justify-center rounded-2xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800"
        >
          <svg
            className="mr-2 h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          メンバーを追加
        </Link>
      </div>

      <nav className="rounded-3xl border border-zinc-200 bg-white/80 px-6 py-3 shadow-sm shadow-zinc-200/70">
        <ul className="flex flex-wrap gap-3 text-sm font-semibold text-zinc-500">
          {navItems.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className={`rounded-full px-4 py-2 transition ${
                  item.active
                    ? "bg-zinc-950 text-white shadow-sm shadow-zinc-900/30"
                    : "text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <header className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Admin Dashboard</p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-zinc-950">{displayName} さん、おかえりなさい！</h1>
            <p className="mt-2 text-base text-zinc-600">
              {businessName} の外注管理サマリー。承認・支払・契約の最新状況を一元管理できます。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900">
              招待リンクを発行
            </button>
            <button className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 shadow-sm hover:border-amber-300">
              レポートを送信
            </button>
            <button className="rounded-2xl bg-zinc-950 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 hover:bg-zinc-800">
              新しい契約を作成
            </button>
          </div>
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        {getMetrics(contractors).map((metric) => (
          <div
            key={metric.label}
            className="rounded-3xl border border-zinc-200 bg-white/80 p-6 shadow-sm shadow-zinc-200/70"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              {metric.label}
            </p>
            <p className="mt-4 text-3xl font-semibold text-zinc-950">{metric.value}</p>
            <p className="mt-2 text-sm text-zinc-600">{metric.detail}</p>
          </div>
        ))}
      </section>

      <section id="reports" className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-zinc-950">タスクと承認</h2>
              <p className="text-sm text-zinc-500">委託者側で対応すべきアクション</p>
            </div>
            <button className="text-sm font-semibold text-amber-600">すべて表示</button>
          </div>
          <ul className="space-y-4">
            {tasks.map((task) => (
              <li
                key={task.title}
                className="rounded-2xl border border-zinc-100 bg-white px-5 py-4 shadow-inner shadow-zinc-100/70"
              >
                <p className="text-sm font-semibold text-zinc-900">{task.title}</p>
                <p className="text-xs text-zinc-500">{task.assignee}</p>
                <div className="mt-3 flex items-center justify-between text-sm text-zinc-600">
                  <span>期限: {task.due}</span>
                  <span className="rounded-full bg-zinc-900/5 px-3 py-1 text-xs text-zinc-900">{task.status}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
            <p className="text-sm font-semibold text-amber-900">次の優先アクションをチームに共有しました。</p>
            <p className="text-xs text-amber-800/80">Slack #admin-review に自動通知済み</p>
          </div>
        </div>
        <div className="space-y-4 rounded-3xl border border-indigo-100 bg-indigo-50/70 p-8">
          <h2 className="text-xl font-semibold text-indigo-950">今月のレポート</h2>
          <p className="text-sm leading-relaxed text-indigo-900/80">
            源泉徴収や支払実績、契約更新リストをワンクリックで出力できます。会計ソフトへのCSV連携もこの画面から。
          </p>
          <button className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-indigo-500/30 transition hover:bg-indigo-500">
            レポートをエクスポート
          </button>
          <div className="rounded-2xl border border-white/60 bg-white/70 p-4 text-sm text-indigo-900/90">
            ・インボイス番号リストを更新しました。
            <br />
            ・次の税区分変更: 7/1 施行。
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-zinc-950">契約・承認の進捗</h2>
              <p className="text-sm text-zinc-500">直近 7 日間の依頼状況</p>
            </div>
            <button className="text-sm font-semibold text-zinc-500 hover:text-zinc-900">CSV を出力</button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {approvals.map((item) => (
              <div key={item.title} className="rounded-2xl border border-zinc-100 bg-white p-5">
                <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
                <p className="mt-1 text-xs text-zinc-500">担当: {item.owner}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-zinc-600">期限: {item.due}</span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                    対応中
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">直近のアクティビティ</h2>
          <ul className="space-y-4">
            {activityFeed.map((activity) => (
              <li key={activity.title} className="flex items-start gap-4">
                <div className="rounded-2xl bg-zinc-900/5 px-3 py-1 text-xs font-semibold text-zinc-700">
                  {activity.time}
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900">{activity.title}</p>
                  <p className="text-xs text-zinc-500">{activity.detail}</p>
                  <span className="mt-2 inline-flex rounded-full bg-zinc-900/5 px-3 py-1 text-xs text-zinc-600">
                    {activity.badge}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContractorDirectory contractors={contractors as any} payouts={payouts} />

      <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-zinc-950">役職管理</h2>
            <p className="text-sm text-zinc-500">メンバーの役職を管理します</p>
          </div>
        </div>
        <JobTitleManager />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-gradient-to-br from-zinc-950 to-zinc-900 p-8 text-white shadow-lg shadow-zinc-900/30">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/60">Automation</p>
          <h2 className="text-2xl font-semibold">ワークフローを自動化</h2>
          <p className="text-sm text-white/70">
            承認された請求書を自動で Slack / 会計ソフトへ共有。ライセンスの有効期限もリマインドします。
          </p>
          <button className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/20">
            オートメーションを設定
          </button>
        </div>
        <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70 lg:col-span-2">
          <h2 className="text-xl font-semibold text-zinc-950">クイックアクション</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                className="rounded-2xl border border-zinc-100 bg-white px-4 py-5 text-left shadow-inner shadow-zinc-100/70 transition hover:border-zinc-900"
              >
                <p className="text-sm font-semibold text-zinc-900">{action.label}</p>
                <p className="mt-2 text-xs text-zinc-500">{action.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

