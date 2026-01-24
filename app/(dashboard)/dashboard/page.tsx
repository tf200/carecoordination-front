"use client";

import Routes from "@/common/routes";
import DashboardContent from "./_components/dashboard-content";


import withAuth, { AUTH_MODE } from "@/common/hocs/with-auth";
import { useAuth } from "@/hooks/auth/use-auth";
import CoordinatorDashboardContent from "./_components/coordinator-dashboard-content";

function DashboardPage() {
  const { user } = useAuth({ autoFetch: true });
  if (user && user.role === "admin") {
    return <DashboardContent />;

  }
  return <CoordinatorDashboardContent />
}

export default withAuth(DashboardPage, { mode: AUTH_MODE.LOGGED_IN, redirectUrl: Routes.Auth.Login });