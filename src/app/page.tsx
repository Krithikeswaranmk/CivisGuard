import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { TrustGrid } from "@/components/sections/TrustGrid";
import { ProblemEducation } from "@/components/sections/ProblemEducation";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Features } from "@/components/sections/Features";
import { PrivacyScore } from "@/components/sections/PrivacyScore";
import { Pricing } from "@/components/sections/Pricing";
import { Compliance } from "@/components/sections/Compliance";
import { Security } from "@/components/sections/Security";
import { Research } from "@/components/sections/Research";
import { FinalCTA } from "@/components/sections/FinalCTA";

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-bg selection:bg-brand-accent/30 selection:text-white">
      <Navbar />
      <Hero />
      <TrustGrid />
      <ProblemEducation />
      <HowItWorks />
      <Features />
      <PrivacyScore />
      <Pricing />
      <Compliance />
      <Security />
      <Research />
      <FinalCTA />
      <Footer />
    </main>
  );
}
