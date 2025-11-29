import { NextRequest, NextResponse } from "next/server";
import { collection, addDoc, getDocs, query, where, orderBy } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { auth } from "@/lib/auth";

// GET: メンバーのノート一覧を取得
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = params;
    const notesRef = collection(db, "contractor_notes");
    const q = query(notesRef, where("contractorId", "==", id), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    const notes = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json({ error: "ノートの取得に失敗しました" }, { status: 500 });
  }
}

// POST: 新しいノートを追加
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = params;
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
    return NextResponse.json({ error: "ノートの追加に失敗しました" }, { status: 500 });
  }
}

