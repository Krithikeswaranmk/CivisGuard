import { protectRoute } from "@/lib/utils/routeProtection";
import { PolicyIntelligenceView } from "./components/PolicyIntelligenceView";

export default async function PolicyIntelligencePage() {
    await protectRoute();

    return (
        <div className="relative min-h-screen">
            {/* Ambient Background for this specific module */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[150px] rounded-full mix-blend-screen" />
                <div className="absolute bottom-[20%] left-[-5%] w-[30%] h-[30%] bg-indigo-500/10 blur-[150px] rounded-full mix-blend-screen" />
            </div>

            <div className="relative z-10 space-y-8">
                <PolicyIntelligenceView />
            </div>
        </div>
    );
}
