import MainNavbar from "@/components/main-navbar"
import Footer from "@/components/footer"
import FeaturesSection from "@/components/features-section"
import StickyProductShowcase from "@/components/sticky-product-showcase"

export const metadata = {
  title: "Features | FounderPilot",
  description: "Explore the features of FounderPilot.",
}

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MainNavbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Everything you need to tame the chaos
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            FounderPilot is not just a dashboard, it's a decision engine that brings order to your startup.
          </p>
        </div>

        <FeaturesSection />
        
        <div className="mt-16">
          <StickyProductShowcase />
        </div>
      </main>

      <Footer />
    </div>
  )
}
