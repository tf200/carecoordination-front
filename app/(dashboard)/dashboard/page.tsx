"use client";

import Routes from "@/common/routes";
import DashboardContent from "./_components/dashboard-content";


import withAuth, { AUTH_MODE } from "@/common/hocs/with-auth";

function DashboardPage() {
  return <DashboardContent />;
}

export default withAuth(DashboardPage,{mode:AUTH_MODE.LOGGED_IN,redirectUrl:Routes.Auth.Login});