import { Navbar } from "@/components/layout/Navbar";
import { VasudhaMarquee } from "@/components/layout/VasudhaMarquee";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { TimelineSection } from "@/components/sections/TimelineSection";
import { PrizePoolSection } from "@/components/sections/PrizePoolSection";
import { FocusAreasSection } from "@/components/sections/FocusAreasSection";
import { EligibilitySection } from "@/components/sections/EligibilitySection";
import { RegistrationSection } from "@/components/sections/RegistrationSection";
import { BuildItSection } from "@/components/sections/BuildItSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <VasudhaMarquee />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <AboutSection />
        <TimelineSection />
        <PrizePoolSection />
        <FocusAreasSection />
        <EligibilitySection />
        <RegistrationSection />
        <BuildItSection />
      </main>
      <Footer />
    </>
  );
}
