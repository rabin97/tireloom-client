import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { TrustEngineSection } from "@/components/landing/trust-engine";
import { EnterpriseCapabilities } from "@/components/landing/enterprise-capabilities";
import { SecurityEscrowSection } from "@/components/landing/security-escrow";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaFooter } from "@/components/landing/cta-footer";

export default function Home() {
  return (
    <main className="app-shell min-h-screen overflow-x-hidden">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <Navbar />
      <HeroSection />
      <TrustEngineSection />
      <EnterpriseCapabilities />
      <SecurityEscrowSection />
      <TestimonialsSection />
      <FaqSection />
      <CtaFooter />
    </main>
  );
}
