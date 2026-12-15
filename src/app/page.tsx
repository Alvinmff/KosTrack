import { DayNightScroll } from "@/components/landing/day-night-scroll";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCta } from "@/components/landing/final-cta";
import { FloorPlan } from "@/components/landing/floor-plan";
import { FeaturesSection } from "@/components/landing/features-section";
import { LandingFooter } from "@/components/landing/footer";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { ImpactNumbers } from "@/components/landing/impact-numbers";
import { LandingNavbar } from "@/components/landing/navbar";
import { Marquee } from "@/components/landing/marquee";
import { ProblemSection } from "@/components/landing/problem-section";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNavbar />
      <main>
        <HeroSection />
        <DayNightScroll />
        <FloorPlan />
        <ProblemSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ImpactNumbers />
        <Marquee />
        <FaqSection />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
