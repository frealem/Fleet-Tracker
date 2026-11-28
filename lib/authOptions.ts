// lib/authOptions.ts
import { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/app/models/user";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Please enter email and password.");
                }

                await connectToDatabase();
                const user = await User.findOne({ email: credentials.email }).select("+password");
                if (!user) throw new Error("Invalid email or password.");

                const isPasswordValid = await bcrypt.compare(
                    credentials.password as string, 
                    user.password
                );

                if (!isPasswordValid) throw new Error("Invalid email or password.");

               return {
  id: user._id.toString(),
  email: user.email,
  name: user.full_name,
  full_name: user.full_name,
  role: user.role,
  tenantId: user.tenantId ? user.tenantId.toString() : undefined,
};
            }
        })
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
  async jwt({ token, user }) {
    if (user) {
      token.role = user.role;
      token.id = user.id;
      token.tenantId = user.tenantId;
      token.full_name = user.full_name;
    }
    return token;
  },
  async session({ session, token }) {
    if (session.user) {
      session.user.role = token.role;
      session.user.tenantId = token.tenantId;
      session.user.email = token.email as string;
      session.user.full_name = token.full_name;
      session.user.id = token.id;
    }
    return session;
  },
},
    pages: {
        signIn: "/login",
        
    },
    secret:process.env.NEXTAUTH_SECRET,
};