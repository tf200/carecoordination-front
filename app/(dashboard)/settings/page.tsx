"use client";

import withAuth from "@/common/hocs/with-auth";
import { redirect } from "next/navigation";

function SettingsPage() {
    redirect("/settings/roles");
    return null;
}

export default withAuth(SettingsPage);
