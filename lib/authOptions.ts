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
                    full_name: user.full_name,
                    role: user.role,
                    tenantId: user.tenantId.toString(),
                };
            }
        })
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({token,user}){
            if(user){
                token.role = (user as any).role;
                token.id=(user as any).id;
        token.tenantId = (user as any).tenantId;
                token.full_name=user.full_name;
            }
            return token;
        },
        async session({session,token}){
            if(session.user){
                session.user.role=token.role as string;
                session.user.tenantId=token.tenantId as string;
                session.user.email=token.email as string;
                session.user.full_name=token.full_name as string;
            }
            return session;
        }},
    pages: {
        signIn: "/login",
        
    },
    secret:process.env.NEXTAUTH_SECRET,
};