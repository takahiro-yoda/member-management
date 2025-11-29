"use client";

import { useState } from "react";

// 初期役職リスト（実際のアプリではデータベースから取得）
const initialJobTitles = ["マネージャー", "シニアエンジニア", "エンジニア", "デザイナー", "PM", "アシスタント"];

export default function JobTitleManager() {
  const [jobTitles, setJobTitles] = useState<string[]>(initialJobTitles);
  const [newTitle, setNewTitle] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");

  function handleAdd() {
    if (newTitle.trim() && !jobTitles.includes(newTitle.trim())) {
      setJobTitles([...jobTitles, newTitle.trim()]);
      setNewTitle("");
    }
  }

  function handleDelete(index: number) {
    setJobTitles(jobTitles.filter((_, i) => i !== index));
  }

  function handleStartEdit(index: number) {
    setEditingIndex(index);
    setEditingValue(jobTitles[index]);
  }

  function handleSaveEdit() {
    if (editingIndex !== null && editingValue.trim()) {
      const updated = [...jobTitles];
      updated[editingIndex] = editingValue.trim();
      setJobTitles(updated);
      setEditingIndex(null);
      setEditingValue("");
    }
  }

  function handleCancelEdit() {
    setEditingIndex(null);
    setEditingValue("");
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAdd();
            }
          }}
          placeholder="新しい役職を入力"
          className="flex-1 rounded-2xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/20"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-2xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-zinc-900/30 transition hover:bg-zinc-800"
        >
          追加
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {jobTitles.map((title, index) => (
          <div
            key={index}
            className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-2 shadow-sm"
          >
            {editingIndex === index ? (
              <>
                <input
                  type="text"
                  value={editingValue}
                  onChange={(e) => setEditingValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSaveEdit();
                    } else if (e.key === "Escape") {
                      handleCancelEdit();
                    }
                  }}
                  className="w-32 rounded-xl border border-zinc-300 px-2 py-1 text-sm outline-none focus:border-zinc-950"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="rounded-xl bg-emerald-500 px-2 py-1 text-xs font-semibold text-white transition hover:bg-emerald-600"
                >
                  保存
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl bg-zinc-200 px-2 py-1 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-300"
                >
                  取消
                </button>
              </>
            ) : (
              <>
                <span className="text-sm font-medium text-zinc-900">{title}</span>
                <button
                  type="button"
                  onClick={() => handleStartEdit(index)}
                  className="rounded-xl bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-200"
                >
                  編集
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(index)}
                  className="rounded-xl bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
                >
                  削除
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

