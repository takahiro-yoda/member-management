import { NextResponse } from "next/server";

import { createAdminUser } from "@/lib/mock-db";
import { validateSignupPayload } from "@/lib/validators";

export async function POST(request: Request) {
  const body = await request.json();
  const { isValid, errors } = validateSignupPayload(body);

  if (!isValid) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    const admin = createAdminUser(body);
    return NextResponse.json(
      {
        message: "登録が完了しました。ログインしてください。",
        admin: {
          id: admin.id,
          name: admin.name,
          businessName: admin.businessName,
          email: admin.email,
          plan: admin.plan,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { errors: { form: error instanceof Error ? error.message : "登録に失敗しました。" } },
      { status: 409 },
    );
  }
}

