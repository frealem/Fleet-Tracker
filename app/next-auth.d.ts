import "next-auth";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "SUPER_ADMIN" | "MANAGER" | "DRIVER" | "CUSTOMER";
      tenantId?: string;
      full_name?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: "SUPER_ADMIN" | "MANAGER" | "DRIVER" | "CUSTOMER";
    tenantId?: string;
    full_name?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "SUPER_ADMIN" | "MANAGER" | "DRIVER" | "CUSTOMER";
    tenantId?: string;
    full_name?: string;
  }
}