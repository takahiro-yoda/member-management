import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { validatePassword } from "@/lib/mock-db";
import { validateLoginPayload } from "@/lib/validators";

const authSecret =
  process.env.NEXTAUTH_SECRET ??
  (process.env.NODE_ENV === "production" ? undefined : "dev-admin-dashboard-secret");

if (!authSecret) {
  throw new Error("Missing NEXTAUTH_SECRET");
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const payload = {
          email: credentials?.email ?? "",
          password: credentials?.password ?? "",
        };

        const { isValid } = validateLoginPayload(payload);
        if (!isValid) {
          return null;
        }

        const admin = validatePassword(payload.email, payload.password);
        if (!admin) {
          return null;
        }

        return {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          businessName: admin.businessName,
          plan: admin.plan,
          role: "admin",
        };
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = "admin";
        token.businessName = user.businessName;
        token.plan = user.plan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) ?? "admin";
        session.user.businessName = token.businessName as string | undefined;
        session.user.plan = token.plan as string | undefined;
      }
      return session;
    },
  },
  secret: authSecret,
};

export function auth() {
  return getServerSession(authOptions);
}

