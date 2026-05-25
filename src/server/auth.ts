import type { NextAuthOptions, DefaultSession } from "next-auth";
import { getServerSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "@/server/db";
import type { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: UserRole;
      handle: string | null;
    } & DefaultSession["user"];
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "database" },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    EmailProvider({
      from: process.env.EMAIL_FROM,
      // In dev without Resend wired up, magic-link URLs are logged to console.
      sendVerificationRequest: async ({ identifier, url }) => {
        if (process.env.RESEND_API_KEY) {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            },
            body: JSON.stringify({
              from: process.env.EMAIL_FROM ?? "no-reply@example.com",
              to: identifier,
              subject: "Your Esports Arena sign-in link",
              html: `<p>Click to sign in: <a href="${url}">${url}</a></p>`,
            }),
          });
        } else {
          // eslint-disable-next-line no-console
          console.log(`[auth] magic link for ${identifier}: ${url}`);
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        const u = user as unknown as { id: string; role: UserRole; handle: string | null };
        session.user.id = u.id;
        session.user.role = u.role;
        session.user.handle = u.handle;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/sign-in",
    verifyRequest: "/auth/verify",
  },
};

export const getSession = () => getServerSession(authOptions);
