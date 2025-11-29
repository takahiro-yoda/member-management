import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      role: string;
      businessName?: string;
      plan?: string;
    };
  }

  interface User {
    role?: string;
    businessName?: string;
    plan?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    businessName?: string;
    plan?: string;
  }
}

