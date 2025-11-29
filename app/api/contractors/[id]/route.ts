import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, updateDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { auth } from "@/lib/auth";

// GET: 特定のメンバーを取得
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await Promise.resolve(params);
    const docRef = doc(db, "contractors", id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ error: "メンバーが見つかりません" }, { status: 404 });
    }

    return NextResponse.json({ id: docSnap.id, ...docSnap.data() });
  } catch (error) {
    console.error("Error fetching contractor:", error);
    const errorMessage = error instanceof Error ? error.message : "データの取得に失敗しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// PUT: メンバー情報を更新
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = await Promise.resolve(params);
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

    const docRef = doc(db, "contractors", id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ error: "メンバーが見つかりません" }, { status: 404 });
    }

    // 更新データを準備（undefinedのフィールドは除外）
    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (name !== undefined) updateData.name = name;
    if (role !== undefined) updateData.role = role;
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (status !== undefined) updateData.status = status;
    if (location !== undefined) updateData.location = location;
    if (hourlyRate !== undefined) updateData.hourlyRate = hourlyRate;
    if (workload !== undefined) updateData.workload = workload;
    if (capacity !== undefined) updateData.capacity = capacity;
    if (contractForm !== undefined) updateData.contractForm = contractForm;
    if (contractType !== undefined) updateData.contractType = contractType;
    if (term !== undefined) updateData.term = term;
    if (paymentCycle !== undefined) updateData.paymentCycle = paymentCycle;
    if (supervisor !== undefined) {
      updateData.supervisor = supervisor;
      updateData.pm = supervisor !== "N/A" ? supervisor : "";
    }
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (postalCode !== undefined) updateData.postalCode = postalCode;
    if (photoUrl !== undefined) updateData.photoUrl = photoUrl;

    await updateDoc(docRef, updateData);

    // TODO: パスワードが提供された場合、Firebase Authenticationのパスワードを更新する必要があります

    const updatedDoc = await getDoc(docRef);
    return NextResponse.json({ id: updatedDoc.id, ...updatedDoc.data() });
  } catch (error) {
    console.error("Error updating contractor:", error);
    const errorMessage = error instanceof Error ? error.message : "メンバーの更新に失敗しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

