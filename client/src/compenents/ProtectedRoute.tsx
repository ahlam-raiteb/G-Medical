"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AuthRole,
  consumeLogoutRedirect,
  getDashboardPath,
  isPathAllowedForRole,
  useAuthSession,
} from "@/lib/auth";

type ProtectedRouteProps = {
  allowedRole: AuthRole;
  children: ReactNode;
};

export default function ProtectedRoute({
  allowedRole,
  children,
}: ProtectedRouteProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuthSession();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      if (consumeLogoutRedirect()) {
        router.replace("/login");
        return;
      }

      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== allowedRole || !isPathAllowedForRole(pathname, user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [allowedRole, isLoading, pathname, router, user]);

  if (isLoading || !user || user.role !== allowedRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center">
        <div>
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-pink-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Vérification de votre session...
          </p>
        </div>
      </div>
    );
  }

  return children;
}
