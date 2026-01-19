"use client";

import PublicRegistrationPage from "./_components/public-registration-page";
import withAuth from "@/common/hocs/with-auth";
import { AUTH_MODE } from "@/common/hocs/with-auth";
import Routes from "@/common/routes";

function Aanmelden() {
    return <PublicRegistrationPage />;
}
export default withAuth(Aanmelden, { mode: AUTH_MODE.LOGGED_OUT, redirectUrl: Routes.Common.Home });
