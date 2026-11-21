import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  });

  const isAdminRoute = pathname.startsWith("/admin/platform");
  const isManagerRoute = pathname.startsWith("/dashboard/manager");
  const isDriverRoute = pathname.startsWith("/dashboard/driver");
  const isCustomerRoute = pathname.startsWith("/dashboard/customer");
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup");

  // 1. Guard against unauthenticated visitors on any portal route
  if (!token && (isAdminRoute || isManagerRoute || isDriverRoute || isCustomerRoute)) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Enforce role-based access control
  if (token) {
    const userRole = token.role as string;

    // Prevent logged-in users from visiting login/signup
    if (isAuthRoute) {
      if (userRole === "SUPER_ADMIN") return NextResponse.redirect(new URL("/admin/platform", req.url));
      if (userRole === "MANAGER") return NextResponse.redirect(new URL("/dashboard/manager", req.url));
      if (userRole === "DRIVER") return NextResponse.redirect(new URL("/dashboard/driver", req.url));
      return NextResponse.redirect(new URL("/dashboard/customer", req.url));
    }

    // STRICT CHECK: Only SUPER_ADMIN can access /admin/platform
    if (isAdminRoute && userRole !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Prevent non-managers from accessing manager routes
    if (isManagerRoute && userRole !== "MANAGER" && userRole !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/platform/:path*",
    "/dashboard/:path*",
    "/login",
    "/signup",
  ],
};