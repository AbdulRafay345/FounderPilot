import MainNavbar from "@/components/main-navbar"
import Footer from "@/components/footer"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export const metadata = {
  title: "FAQ | FounderPilot",
  description: "Frequently asked questions about FounderPilot.",
}

const faqData = [
  {
    question: "What exactly is FounderPilot?",
    answer: "FounderPilot is an AI-powered decision engine that turns startup chaos into a daily actionable decision list by detecting risks, priorities, and missed actions across all your tools."
  },
  {
    question: "How does the 'Founder Risk Radar' work?",
    answer: "Our AI continuously scans your connected tools (like Gmail, GitHub, Stripe) to detect business risks—such as missed investor replies, silent customers, or broken deployments—and alerts you before they become critical."
  },
  {
    question: "Is it a chatbot?",
    answer: "No, FounderPilot is not just another chatbot wrapper. It is a decision engine. While it uses LLMs to understand context, its primary output is a prioritized dashboard of the 5 things you MUST do today to not break your startup."
  },
  {
    question: "Is my data secure?",
    answer: "Yes, data security is our top priority. We use industry-standard encryption and only access the data you explicitly permit to generate your daily briefings."
  },
  {
    question: "What integrations do you support?",
    answer: "We currently support Gmail, Google Calendar, Notion, GitHub, and Stripe. We are continuously adding more integrations to give you a complete view of your startup's chaos."
  }
]

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <MainNavbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container px-4 md:px-6 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-muted-foreground">
              Everything you need to know about FounderPilot.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqData.map((item, index) => (
              <AccordionItem
                value={`item-${index + 1}`}
                key={index}
                className="bg-gray-50 border border-gray-200 rounded-xl shadow-sm overflow-hidden"
              >
                <AccordionTrigger className="text-lg font-medium hover:no-underline text-left px-6 py-4 text-gray-900">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base text-gray-700 bg-white px-6 pt-4 pb-5">
                  <p>{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </main>

      <Footer />
    </div>
  )
}
