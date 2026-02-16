"use client";

import { LegalLayout } from "@/components/legal/LegalLayout";

export default function TermsOfServicePage() {
    return (
        <LegalLayout
            title="Terms of Service"
            subtitle="The rules of the workspace."
            lastUpdated="February 16, 2026"
            version="v1.0"
            summaryItems={[
                "You retain ownership of your data.",
                "You control advanced feature activation.",
                "We do not perform hidden tracking.",
                "You may terminate service anytime.",
                "We clearly disclose processing practices."
            ]}
        >
            <section>
                <h2>1. Acceptance of Terms</h2>
                <p>
                    By accessing or using CivisGuard, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the platform.
                </p>
            </section>

            <section>
                <h2>2. User Content and Ownership</h2>
                <p>
                    You retain all rights, title, and interest in and to any documents, data, or metadata you authorize CivisGuard to process. We do not claim ownership of your data.
                </p>
                <h3>2.1 License to Process</h3>
                <p>
                    You grant CivisGuard a limited, non-exclusive license to process your data for the sole purpose of providing privacy intelligence and scores.
                </p>
            </section>

            <section>
                <h2>3. Prohibited Use</h2>
                <p>
                    You agree not to use CivisGuard for any illegal or unauthorized purpose. You may not attempt to reverse engineer the platform or access data belonging to other users.
                </p>
            </section>

            <section>
                <h2>4. Service Availability</h2>
                <p>
                    We strive for high availability but do not guarantee uninterrupted service. CivisGuard is provided "as is" and "as available."
                </p>
            </section>

            <section>
                <h2>5. Termination</h2>
                <p>
                    You may terminate these terms at any time by deleting your account. Upon termination, your right to use CivisGuard will immediately cease.
                </p>
            </section>

            <section>
                <h2>6. Limitation of Liability</h2>
                <p>
                    CivisGuard provides informational privacy risk analysis. We are not responsible for any security breaches or privacy incidents occurring on third-party platforms that you may interact with.
                </p>
            </section>
        </LegalLayout>
    );
}
