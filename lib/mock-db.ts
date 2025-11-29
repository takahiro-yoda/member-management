import { randomUUID } from "crypto";

export type AdminUser = {
  id: string;
  name: string;
  businessName: string;
  email: string;
  password: string;
  plan: string;
};

const adminUsers: AdminUser[] = [
  {
    id: "seed-admin",
    name: "田中 管理者",
    businessName: "Freelance Ops Studio",
    email: "admin@example.com",
    password: "password123",
    plan: "ソロ",
  },
];

export function findAdminByEmail(email: string) {
  return adminUsers.find((admin) => admin.email.toLowerCase() === email.toLowerCase());
}

export function createAdminUser(payload: Omit<AdminUser, "id">) {
  const existing = findAdminByEmail(payload.email);
  if (existing) {
    throw new Error("既に登録済みのメールアドレスです。");
  }

  const newAdmin: AdminUser = {
    ...payload,
    id: randomUUID(),
  };

  adminUsers.push(newAdmin);
  return newAdmin;
}

export function validatePassword(email: string, plainPassword: string) {
  const admin = findAdminByEmail(email);
  if (!admin) {
    return null;
  }

  return admin.password === plainPassword ? admin : null;
}

