import Header from "@/components/dashboard/Header";
import CommandBar from "@/components/dashboard/CommandBar";
import AuthProvider from "@/lib/providers/AuthProvider";
import SocketProvider from "@/lib/providers/SocketProvider";
import QueryProvider from "@/lib/providers/QueryProvider";
import { protectRoute } from "@/lib/utils/routeProtection";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Server-side protection
    await protectRoute();

    return (
        <AuthProvider>
            <QueryProvider>
                <SocketProvider>
                    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30 relative overflow-hidden mesh-gradient">
                        {/* Diamond Texture Layer */}
                        <div className="fixed inset-0 pointer-events-none grain-overlay z-0" />

                        <CommandBar />

                        <div className="min-h-screen flex flex-col relative z-10 transition-all duration-500">
                            <Header />

                            <main className="flex-1 p-6 lg:p-10 max-w-[1700px] mx-auto w-full pt-10">
                                {children}
                            </main>

                            {/* Toast container placeholder */}
                            <div id="toast-root" className="fixed top-4 right-4 z-[100] space-y-2 pointer-events-none" />
                        </div>
                    </div>
                </SocketProvider>
            </QueryProvider>
        </AuthProvider>
    );
}
