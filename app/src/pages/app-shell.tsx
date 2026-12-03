import { Outlet } from "react-router";
import { AppHeader } from "@/components/pixel/app-header";

export function AppShell() {
    return (
        <div className="flex min-h-dvh flex-col bg-primary lg:h-dvh">
            <AppHeader />
            <Outlet />
        </div>
    );
}
