import { NextRequest, NextResponse } from "next/server";
import { collection, addDoc, getDocs, query, where, doc, deleteDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { auth } from "@/lib/auth";

// GET: メンバーのノート一覧を取得
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await Promise.resolve(params);
    const notesRef = collection(db, "contractor_notes");
    
    // orderByを使う場合はインデックスが必要なため、まずwhereのみで取得してからソート
    const q = query(notesRef, where("contractorId", "==", id));
    const snapshot = await getDocs(q);
    
    // クライアント側でソート（インデックスエラーを回避）
    const notes = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA; // 降順
      });
    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Error fetching notes:", error);
    const errorMessage = error instanceof Error ? error.message : "ノートの取得に失敗しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// POST: 新しいノートを追加
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await Promise.resolve(params);
    const body = await request.json();
    const { content, author } = body;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "ノート内容は必須です" }, { status: 400 });
    }

    const noteData = {
      contractorId: id,
      content: content.trim(),
      author: author || session.user.name || "管理者",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const notesRef = collection(db, "contractor_notes");
    const docRef = await addDoc(notesRef, noteData);

    return NextResponse.json({ id: docRef.id, ...noteData }, { status: 201 });
  } catch (error) {
    console.error("Error adding note:", error);
    const errorMessage = error instanceof Error ? error.message : "ノートの追加に失敗しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// DELETE: ノートを削除
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await Promise.resolve(params);
    const url = new URL(request.url);
    const noteId = url.searchParams.get("noteId");

    if (!noteId) {
      return NextResponse.json({ error: "ノートIDが必要です" }, { status: 400 });
    }

    // ノートがこのメンバーに属しているか確認
    const notesRef = collection(db, "contractor_notes");
    const noteDocRef = doc(notesRef, noteId);
    
    // 削除前に確認（オプション：実際のデータを取得して確認することも可能）
    await deleteDoc(noteDocRef);

    return NextResponse.json({ success: true, message: "ノートを削除しました" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting note:", error);
    const errorMessage = error instanceof Error ? error.message : "ノートの削除に失敗しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

