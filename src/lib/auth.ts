import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// Demo users — replace with Firestore user lookup in production
const DEMO_USERS = [
  {
    id: "1",
    name: "Admin Sistema",
    email: "admin@qeme.com",
    password: "admin123",
    role: "admin" as const,
  },
  {
    id: "2",
    name: "Carlos Rodríguez",
    email: "tecnico@qeme.com",
    password: "tecnico123",
    role: "tecnico" as const,
  },
  {
    id: "3",
    name: "Laura Méndez",
    email: "supervisor@qeme.com",
    password: "super123",
    role: "supervisor" as const,
  },
];

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = DEMO_USERS.find(
          (u) =>
            u.email === credentials.email &&
            u.password === credentials.password
        );

        if (!user) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as typeof user & { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id: string; role: string }).id =
          token.id as string;
        (session.user as typeof session.user & { id: string; role: string }).role =
          token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
};
