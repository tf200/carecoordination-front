"use client";

import LoginPage from "./_components/login-page";
import withAuth from "@/common/hocs/with-auth";
import { AUTH_MODE } from "@/common/hocs/with-auth";
import Routes from "@/common/routes";

function Home() {
  return <LoginPage />;
}
export default withAuth(Home, { mode: AUTH_MODE.LOGGED_OUT, redirectUrl: Routes.Common.Home });
