import { ReactNode } from "react";
import ProtectedRoute from "@/compenents/ProtectedRoute";

export default function UserDashboardLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute allowedRole="MEMBER">{children}</ProtectedRoute>;
}
