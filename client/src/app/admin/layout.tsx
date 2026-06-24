import { ReactNode } from "react";
import ProtectedRoute from "@/compenents/ProtectedRoute";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute allowedRole="ADMIN">{children}</ProtectedRoute>;
}
