import { NextRequest, NextResponse } from "next/server";
import { collection, getDocs, addDoc, doc, updateDoc, query, where, getDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { auth } from "@/lib/auth";

// GET: メンバー一覧を取得
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const contractorsRef = collection(db, "contractors");
    const snapshot = await getDocs(contractorsRef);
    const contractors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ contractors });
  } catch (error) {
    console.error("Error fetching contractors:", error);
    return NextResponse.json({ error: "データの取得に失敗しました" }, { status: 500 });
  }
}

// POST: 新しいメンバーを追加
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      role,
      jobTitle,
      avatar,
      status,
      location,
      hourlyRate,
      workload,
      capacity,
      contractForm,
      contractType,
      term,
      paymentCycle,
      supervisor,
      email,
      phone,
      address,
      postalCode,
      photoUrl,
      password,
    } = body;

    // バリデーション
    if (!name || !role || !email || !password) {
      return NextResponse.json({ error: "必須項目が不足しています" }, { status: 400 });
    }

    // メールアドレスの重複チェック
    const contractorsRef = collection(db, "contractors");
    const q = query(contractorsRef, where("email", "==", email));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return NextResponse.json({ error: "このメールアドレスは既に登録されています" }, { status: 400 });
    }

    // メンバーデータを保存
    const contractorData = {
      name,
      role,
      jobTitle: jobTitle || "",
      avatar: avatar || name.charAt(0),
      status: status || "稼働中",
      location: location || "東京 / リモート",
      hourlyRate,
      workload: workload || "",
      capacity: capacity || "",
      contractForm: contractForm || "業務委託契約",
      contractType: contractType || "",
      term: term || "",
      paymentCycle: paymentCycle || "",
      supervisor: supervisor || "N/A",
      email,
      phone: phone || "",
      address: address || "",
      postalCode: postalCode || "",
      photoUrl: photoUrl || "",
      pm: supervisor !== "N/A" ? supervisor : "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const docRef = await addDoc(contractorsRef, contractorData);

    // TODO: ログインアカウントも作成する必要があります
    // ここでFirebase Authenticationにユーザーを作成するか、
    // 別のAPIエンドポイントで作成する必要があります

    return NextResponse.json({ id: docRef.id, ...contractorData }, { status: 201 });
  } catch (error) {
    console.error("Error adding contractor:", error);
    return NextResponse.json({ error: "メンバーの追加に失敗しました" }, { status: 500 });
  }
}

