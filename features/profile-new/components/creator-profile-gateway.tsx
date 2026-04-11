"use client";

import { TopChrome } from "./top-chrome";
import { HeroIdentityCanvas } from "./hero-identity-canvas";
import { ContextRail } from "./context-rail";
import { FeaturedProofRack } from "./featured-proof-rack";
import { SocialVerification } from "./social-verification";
import { AudienceIntelligence } from "./audience-intelligence";
import { PortfolioGallery } from "./portfolio-gallery";
import { ReviewsEndorsements } from "./reviews-endorsements";
import { CareerArc } from "./career-arc";
import { EducationCertifications } from "./education-certifications";

export function CreatorProfileGateway() {
  return (
    <div className="app-shell min-h-screen text-slate-900 pb-20">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      {/* Global Top Chrome */}
      <div className="sticky top-0 z-50 px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <TopChrome />
        </div>
      </div>

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Column - Hero & Content Sections (8 columns on large desktop) */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <HeroIdentityCanvas />
            <FeaturedProofRack />
            <SocialVerification />
            <AudienceIntelligence />
            <PortfolioGallery />
            <ReviewsEndorsements />
            <CareerArc />
            <EducationCertifications />
          </div>

          {/* Context Rail - Right Column (4 columns) */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="sticky top-28 flex flex-col gap-6">
              <ContextRail />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
