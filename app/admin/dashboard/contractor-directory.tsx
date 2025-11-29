"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";

type Contractor = {
  id?: string;
  name: string;
  role: string;
  jobTitle?: string;
  avatar: string;
  status: string;
  location: string;
  hourlyRate: string;
  workload: string;
  capacity: string;
  contractType: string;
  term: string;
  paymentCycle: string;
  pm: string;
  [key: string]: any; // Firestoreから取得する追加フィールドに対応
};

type Note = {
  id: string;
  contractorId: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
};

type Payout = {
  label: string;
  amount: string;
  due: string;
  detail: string;
};

type ContractorDirectoryProps = {
  contractors: Contractor[];
  payouts: Payout[];
};

export default function ContractorDirectory({ contractors, payouts }: ContractorDirectoryProps) {
  const initialContractor = useMemo(() => contractors[0] ?? null, [contractors]);
  // useStateの初期化を関数形式にして、Hydrationエラーを防ぐ
  const [activeContractor, setActiveContractor] = useState<Contractor | null>(() => initialContractor);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [isNotesLoading, setIsNotesLoading] = useState(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNoteAuthor, setNewNoteAuthor] = useState("");
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [isDeletingNote, setIsDeletingNote] = useState(false);

  // 検索フィルタリング
  const filteredContractors = useMemo(() => {
    if (!searchQuery.trim()) {
      return contractors;
    }
    const query = searchQuery.toLowerCase();
    return contractors.filter(
      (contractor) =>
        contractor.name.toLowerCase().includes(query) ||
        contractor.role.toLowerCase().includes(query) ||
        contractor.status.toLowerCase().includes(query) ||
        contractor.location.toLowerCase().includes(query)
    );
  }, [contractors, searchQuery]);

  // フィルタリング後の最初の契約者を設定
  const currentActiveContractor = useMemo(() => {
    if (!activeContractor) {
      return filteredContractors[0] ?? null;
    }
    // アクティブな契約者がフィルタリング結果に含まれているか確認
    const found = filteredContractors.find((c) => c.name === activeContractor.name);
    return found ?? filteredContractors[0] ?? null;
  }, [filteredContractors, activeContractor]);

  // contractorsが空の場合は空の状態を表示
  if (!contractors || contractors.length === 0) {
    return (
      <section id="contractors" className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70 xl:col-span-2">
          <p className="text-sm text-zinc-500">メンバーが登録されていません</p>
        </div>
        <div id="payments" className="space-y-5 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">支払ステータス</h2>
          <div className="space-y-4">
            {payouts.map((item) => (
              <div key={item.label} className="rounded-2xl border border-zinc-100 bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{item.label}</p>
                <p className="mt-3 text-2xl font-semibold text-zinc-950">{item.amount}</p>
                <p className="mt-1 text-sm text-zinc-600">期限: {item.due}</p>
                <p className="text-xs text-zinc-500">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ノートを取得
  useEffect(() => {
    async function fetchNotes() {
      if (!activeContractor?.id || !isModalOpen) {
        return;
      }
      setIsNotesLoading(true);
      try {
        const response = await fetch(`/api/contractors/${activeContractor.id}/notes`);
        if (response.ok) {
          const data = await response.json();
          setNotes(data.notes || []);
        }
      } catch (error) {
        console.error("Error fetching notes:", error);
      } finally {
        setIsNotesLoading(false);
      }
    }
    fetchNotes();
  }, [activeContractor?.id, isModalOpen]);

  function openProfile(contractor: Contractor) {
    setActiveContractor(contractor);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setNotes([]);
    setIsAddNoteModalOpen(false);
    setNewNoteContent("");
    setNewNoteAuthor("");
  }

  async function handleAddNote() {
    if (!activeContractor?.id || !newNoteContent.trim()) {
      return;
    }

    setIsSubmittingNote(true);
    try {
      const response = await fetch(`/api/contractors/${activeContractor.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newNoteContent,
          author: newNoteAuthor || "管理者",
        }),
      });

      if (response.ok) {
        const newNote = await response.json();
        setNotes([newNote, ...notes]);
        setNewNoteContent("");
        setNewNoteAuthor("");
        setIsAddNoteModalOpen(false);
      } else {
        const errorData = await response.json().catch(() => ({ error: "ノートの追加に失敗しました" }));
        console.error("Error response:", errorData);
        alert(errorData.error || "ノートの追加に失敗しました");
      }
    } catch (error) {
      console.error("Error adding note:", error);
      alert("ノートの追加に失敗しました");
    } finally {
      setIsSubmittingNote(false);
    }
  }

  async function handleDeleteNote(noteId: string) {
    if (!activeContractor?.id || !noteId) {
      return;
    }

    setIsDeletingNote(true);
    try {
      const response = await fetch(`/api/contractors/${activeContractor.id}/notes?noteId=${noteId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // ノート一覧から削除
        setNotes(notes.filter((note) => note.id !== noteId));
        setNoteToDelete(null);
      } else {
        const errorData = await response.json().catch(() => ({ error: "ノートの削除に失敗しました" }));
        console.error("Error response:", errorData);
        alert(errorData.error || "ノートの削除に失敗しました");
      }
    } catch (error) {
      console.error("Error deleting note:", error);
      alert("ノートの削除に失敗しました");
    } finally {
      setIsDeletingNote(false);
    }
  }

  return (
    <>
      <section id="contractors" className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70 xl:col-span-2">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">Members / Contracts</p>
              <h2 className="mt-1 text-xl font-semibold text-zinc-950">メンバー / 契約管理</h2>
              <p className="text-sm text-zinc-500">正規社員・業務委託契約者を一元管理。稼働状況・キャパシティ・契約単価を表示。</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900">
                フィルター
              </button>
              <button className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 shadow-sm hover:border-amber-300">
                CSV を出力
              </button>
              <Link
                href="/admin/dashboard/contractors/add"
                className="rounded-2xl bg-zinc-950 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800"
              >
                メンバーを追加
              </Link>
            </div>
          </div>
          <div className="mt-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="メンバーを検索（名前、役割、ステータス、ロケーション）"
                className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 pl-10 text-sm text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
              />
              <svg
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
                  aria-label="検索をクリア"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
            {searchQuery && (
              <p className="mt-2 text-xs text-zinc-500">
                {filteredContractors.length} 件のメンバーが見つかりました
              </p>
            )}
          </div>
          <div className="max-h-[600px] overflow-y-auto pr-2">
            <div className="grid gap-4">
              {filteredContractors.length > 0 ? (
                filteredContractors.map((contractor) => {
                  const isActive = currentActiveContractor?.name === contractor.name;
                  return (
                    <button
                      key={contractor.name}
                      type="button"
                      onClick={() => {
                        setActiveContractor(contractor);
                        openProfile(contractor);
                      }}
                      className={`flex flex-col gap-4 rounded-2xl border bg-white px-5 py-4 text-left shadow-inner shadow-zinc-100/70 transition md:flex-row md:items-center md:justify-between ${
                        isActive ? "border-zinc-900" : "border-zinc-100 hover:border-zinc-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900/5 text-base font-semibold text-zinc-700">
                          {contractor.avatar}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-zinc-900">{contractor.name}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <p className="text-xs text-zinc-500">{contractor.role}</p>
                            {contractor.jobTitle && contractor.jobTitle !== "N/A" && contractor.jobTitle && (
                              <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                                {Array.isArray(contractor.jobTitle) ? contractor.jobTitle[0] : contractor.jobTitle}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                        <span className="rounded-full bg-zinc-900/5 px-3 py-1 text-xs font-semibold text-zinc-900">
                          {contractor.status}
                        </span>
                        <span>{contractor.capacity}</span>
                        <span>{contractor.location}</span>
                        <span className="font-semibold text-zinc-900">{contractor.hourlyRate}</span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-zinc-200 bg-white px-5 py-8 text-center">
                  <p className="text-sm font-medium text-zinc-500">検索条件に一致するメンバーが見つかりませんでした</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div id="payments" className="space-y-5 rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm shadow-zinc-200/70">
          <h2 className="text-xl font-semibold text-zinc-950">支払ステータス</h2>
          <div className="space-y-4">
            {payouts.map((item) => (
              <div key={item.label} className="rounded-2xl border border-zinc-100 bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{item.label}</p>
                <p className="mt-3 text-2xl font-semibold text-zinc-950">{item.amount}</p>
                <p className="mt-1 text-sm text-zinc-600">期限: {item.due}</p>
                <p className="text-xs text-zinc-500">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-emerald-900">
            支払依頼を経理に送信済み。口座ステータスは自動で同期されます。
          </div>
        </div>
      </section>

      {isModalOpen && activeContractor ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 px-4 py-8">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeContractor.name} のプロフィール`}
            className="relative w-full max-w-3xl space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-2xl shadow-zinc-900/40"
          >
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-full border border-zinc-200 px-3 py-1 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900"
            >
              閉じる
            </button>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900/5 text-lg font-semibold text-zinc-700">
                {activeContractor.avatar}
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">Contractor Profile</p>
                <h2 className="mt-2 text-2xl font-semibold text-zinc-950">{activeContractor.name}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <p className="text-sm text-zinc-500">{activeContractor.role}</p>
                  {activeContractor.jobTitle && activeContractor.jobTitle !== "N/A" && activeContractor.jobTitle && (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                      {Array.isArray(activeContractor.jobTitle) ? activeContractor.jobTitle[0] : activeContractor.jobTitle}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <p className="text-xs text-zinc-500">ステータス</p>
                <p className="mt-1 text-sm font-semibold text-zinc-900">{activeContractor.status}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">ロケーション</p>
                <p className="mt-1 text-sm font-semibold text-zinc-900">{activeContractor.location}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">単価 / 稼働</p>
                <p className="mt-1 text-sm font-semibold text-zinc-900">
                  {activeContractor.hourlyRate} ・ {activeContractor.workload}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-inner shadow-zinc-100/70">
              <h3 className="text-sm font-semibold text-zinc-900">最新の契約情報</h3>
              <dl className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <dt className="text-xs text-zinc-500">契約タイプ</dt>
                  <dd className="text-sm font-semibold text-zinc-900">{activeContractor.contractType}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">契約期間</dt>
                  <dd className="text-sm font-semibold text-zinc-900">{activeContractor.term}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">支払サイト</dt>
                  <dd className="text-sm font-semibold text-zinc-900">{activeContractor.paymentCycle}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">担当 PM</dt>
                  <dd className="text-sm font-semibold text-zinc-900">{activeContractor.pm}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 text-sm text-emerald-900">
              最新のワークログは承認済みです。次の請求書アップロードは 6/18 (火) を予定。
            </div>

            {/* メンバーノートセクション */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-inner shadow-zinc-100/70">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-zinc-900">メンバーノート</h3>
                <button
                  type="button"
                  onClick={() => setIsAddNoteModalOpen(true)}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-900 hover:bg-zinc-50"
                >
                  + ノートを追加
                </button>
              </div>
              {isNotesLoading ? (
                <p className="text-sm text-zinc-500">読み込み中...</p>
              ) : notes.length > 0 ? (
                <div className="space-y-4 max-h-[300px] overflow-y-auto">
                  {notes.map((note) => (
                    <div key={note.id} className="group border-b border-zinc-100 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-sm text-zinc-900 whitespace-pre-wrap">{note.content}</p>
                          <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                            <span>{note.author}</span>
                            <span>•</span>
                            <span>{new Date(note.createdAt).toLocaleDateString("ja-JP", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNoteToDelete(note.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50"
                          title="ノートを削除"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-500">ノートはまだありません</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Link
                href={`/admin/dashboard/contractors/edit?name=${encodeURIComponent(activeContractor.name)}`}
                className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-950 px-4 py-3 text-center text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800"
              >
                プロフィールを編集
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* ノート追加モーダル */}
      {isAddNoteModalOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950/70 px-4 py-8">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ノートを追加"
            className="relative w-full max-w-2xl space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-2xl shadow-zinc-900/40"
          >
            <button
              type="button"
              onClick={() => setIsAddNoteModalOpen(false)}
              className="absolute right-4 top-4 rounded-full border border-zinc-200 px-3 py-1 text-sm font-semibold text-zinc-700 transition hover:border-zinc-900"
            >
              閉じる
            </button>
            <div>
              <h2 className="text-2xl font-semibold text-zinc-950">メンバーノートを追加</h2>
              <p className="mt-2 text-sm text-zinc-500">{activeContractor?.name} さんへのノート</p>
            </div>
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">入力者</span>
                <input
                  type="text"
                  value={newNoteAuthor}
                  onChange={(e) => setNewNoteAuthor(e.target.value)}
                  placeholder="管理者名を入力"
                  className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">ノート内容</span>
                <textarea
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="態度や気づきなどを記録してください"
                  rows={6}
                  className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20 resize-none"
                />
              </label>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddNoteModalOpen(false)}
                  className="flex-1 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-sm font-semibold text-zinc-700 transition hover:border-zinc-900"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleAddNote}
                  disabled={!newNoteContent.trim() || isSubmittingNote}
                  className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-950 px-4 py-3 text-center text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmittingNote ? "保存中..." : "保存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ノート削除確認モーダル */}
      {noteToDelete ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/70 px-4 py-8">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ノートを削除"
            className="relative w-full max-w-md space-y-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-2xl shadow-zinc-900/40"
          >
            <div>
              <h2 className="text-2xl font-semibold text-zinc-950">ノートを削除</h2>
              <p className="mt-2 text-sm text-zinc-500">このノートを削除してもよろしいですか？この操作は取り消せません。</p>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setNoteToDelete(null)}
                disabled={isDeletingNote}
                className="flex-1 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-sm font-semibold text-zinc-700 transition hover:border-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => handleDeleteNote(noteToDelete)}
                disabled={isDeletingNote}
                className="flex-1 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeletingNote ? "削除中..." : "削除"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
