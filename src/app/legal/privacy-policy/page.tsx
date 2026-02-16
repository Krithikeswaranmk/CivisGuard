"use client";

import { LegalLayout } from "@/components/legal/LegalLayout";

export default function PrivacyPolicyPage() {
    return (
        <LegalLayout
            title="Privacy Policy"
            subtitle="How we protect and process your data."
            lastUpdated="February 16, 2026"
            version="v1.0"
            summaryItems={[
                "We do not sell your data.",
                "We only process data you authorize.",
                "We never access private content.",
                "Behavioral inference is optional.",
                "You may delete your account anytime.",
                "We log consent versions transparently."
            ]}
        >
            <section>
                <h2>1. Information we collect</h2>
                <p>
                    CivisGuard is designed to minimize data collection. We only analyze information that is necessary to provide our privacy intelligence services.
                </p>
                <h3>1.1 Metadata Signals</h3>
                <p>
                    With your explicit consent, we may analyze authorized browser-visible metadata such as site permissions, tracker signals, and third-party script signatures.
                </p>
                <h3>1.2 Manually Uploaded Documents</h3>
                <p>
                    If you choose to use our document analyzer, we process the specific policy documents or terms of service files you manually upload. These files are processed in an isolated environment.
                </p>
            </section>

            <section>
                <h2>2. How we use your information</h2>
                <p>
                    Your data is used exclusively to generate your privacy score and reveal potential digital footprint risks.
                </p>
                <ul>
                    <li>Generating the CivisGuard Privacy Score.</li>
                    <li>Identifying third-party tracking behavior.</li>
                    <li>Providing actionable risk mitigation recommendations.</li>
                </ul>
            </section>

            <section>
                <h2>3. Behavioral Inference</h2>
                <p>
                    Advanced Behavioral Inference is a strictly optional feature. It requires explicit opt-in and can be disabled at any time. This feature derives potential behavioral signals from observable metadata.
                </p>
            </section>

            <section>
                <h2>4. Data Retention and Deletion</h2>
                <p>
                    You retain full ownership of your data. You may delete your account and all associated signals at any time through your dashboard settings. Once deleted, data is permanently purged from our active systems.
                </p>
            </section>

            <section>
                <h2>5. Changes to this Policy</h2>
                <p>
                    We will notify you of any significant changes via the platform. We maintain a transparent log of consent versions to ensure you always know what you agreed to.
                </p>
            </section>
        </LegalLayout>
    );
}
