"use client";

import withAuth from "@/common/hocs/with-auth";
import CoordinatorDashboardContent from "./_components/coordinator-dashboard-content";

function CoordinatorDashboardPage() {
    return <CoordinatorDashboardContent />;
}

export default withAuth(CoordinatorDashboardPage);
