// This file replaces the previous content with empty layout and page component temporarily
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Digital Profile | MindMesh",
    description: "Deep Scan Digital Profile Matrix",
};

export default function DigitalProfileLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
