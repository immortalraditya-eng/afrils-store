import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan Password wajib diisi");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) {
          throw new Error("User tidak ditemukan");
        }

        // --- RATE LIMITING ---
        const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
        const recentFailedAttempts = await prisma.loginAttempt.count({
          where: {
            email: credentials.email,
            success: false,
            createdAt: { gte: fifteenMinutesAgo }
          }
        });

        if (recentFailedAttempts >= 5) {
          throw new Error("Terlalu banyak percobaan gagal. Akun terkunci selama 15 menit.");
        }
        // ----------------------

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          await prisma.loginAttempt.create({
            data: {
              email: credentials.email,
              success: false,
            }
          });
          throw new Error("Password salah");
        }

        // Log successful login (optional, but good for tracking)
        await prisma.loginAttempt.create({
          data: {
            email: credentials.email,
            success: true,
          }
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          imageUrl: user.imageUrl,
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        // Cek apakah user udah ada di DB
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! }
        });

        if (!existingUser) {
          // Kalau belum ada, bikin user baru dengan role 'customer'
          await prisma.user.create({
            data: {
              email: user.email!,
              name: user.name || "Customer",
              password: "", // Google auth user doesn't have password
              role: "customer",
              imageUrl: user.image,
            }
          });
        } else if (!existingUser.imageUrl && user.image) {
          // Update google profile pic if missing
          await prisma.user.update({
            where: { email: user.email! },
            data: { imageUrl: user.image }
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        // Note: For Google login, user object only has id, name, email, image
        token.role = (user as any).role || "customer";
        token.id = user.id;
        token.picture = (user as any).imageUrl || user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
        if (token.picture) {
          (session.user as any).image = token.picture;
        }
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
