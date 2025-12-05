"use client";

import MainLayout from '@/components/layout/main-layout'
import { ProtectedRoute } from '@/components/auth/protected-route'

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <ProtectedRoute>
            <MainLayout>
                {children}
            </MainLayout>
        </ProtectedRoute>
    )
}

export default Layout