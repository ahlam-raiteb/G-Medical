import { ReactNode } from "react";
import ProtectedRoute from "@/compenents/ProtectedRoute";

export default function UserLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute allowedRole="MEMBER">{children}</ProtectedRoute>;
}
