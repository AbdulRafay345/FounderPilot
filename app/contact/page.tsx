import MainNavbar from "@/components/main-navbar"
import Footer from "@/components/footer"
import ContactForm from "@/components/contact-form"

export const metadata = {
  title: "Contact | FounderPilot",
  description: "Get in touch with the FounderPilot team.",
}

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MainNavbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container px-4 md:px-6 max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
              Get in touch
            </h1>
            <p className="text-lg text-muted-foreground">
              Have questions about FounderPilot? Want to request a feature or integration? We'd love to hear from you.
            </p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-xl border border-gray-100 shadow-sm">
            <ContactForm />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
