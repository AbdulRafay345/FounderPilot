# Build with AI Hackathon 2026
**GDG on Campus, FAST NUCES CFD**

## Problem Statement: The Founder’s Stack
*Released at Hackathon Kickoff: Monday, April 27, 2026*

---

### The Story
Paul and Sam have been building for eight months. They incorporated in September, raised a pre-seed round of $40,000 from a local angel group, and have been running lean ever since. Paul handles the business: leads, outreach, investor relations, accelerator applications, customer calls, and pitch decks. Sam handles the product: architecture, API integrations, deployment pipelines, and a technical landscape that reshuffles itself every few weeks.

On paper, they are the perfect founding team. In practice, they are two people trying to do the work of ten.

#### Paul’s Week
It is Tuesday morning. Paul is halfway through a Y Combinator application that is due Friday. An investor replies asking for updated MRR figures. He opens Notion, then Google Sheets, then her email, then a WhatsApp thread where Sam sent the latest numbers last Thursday. He pieces together the reply, sends it, and returns to the application. The thread he was building is gone.

The lead from last week’s demo call has gone cold. He forgot to follow up. Their newest customer, onboarded six days ago, is still waiting on a welcome sequence he drafted in Mailchimp and never finished. The pitch deck Sam reviewed has twelve unresolved comments. The accelerator in Singapore closes in three days and he hasn’t started the application. Her calendar has four calls scheduled and he has not prepared for any of them.

Paul is not disorganised. He is simply one person, working across six to eight tools simultaneously, carrying full context on every customer, investor, and partner conversation the company has ever had. Studies estimate that knowledge workers lose an average of 2.1 hours per day to fragmented communication and context-switching alone. For a founder managing this volume without support staff, that number is conservative.

#### Sam’s Week
Sam is debugging a Cloud Run deployment that failed in production at 2am. Alongside that, he is meant to scope the next feature three paying customers have requested, evaluate whether the new Gemini 3.1 Flash release changes their inference costs (it probably does, but he hasn’t run the numbers), review a contract for a new API vendor, and respond to a technical due diligence document an investor sent four days ago.

Their current stack includes Vertex AI, Firebase, Google Cloud Run, a third-party embeddings API, and two SaaS tools they pay for monthly. Combined API and tooling costs have reached approximately $1,200 per month. Sam tracks this in a spreadsheet he updates when he remembers. A new open-source agent framework released last week might let him replace one of those SaaS tools entirely, but evaluating it requires four hours he does not have. His competitors are probably already testing it.

Staying current with AI tooling is not optional. It is a competitive requirement. Model pricing changes reshape unit economics overnight. A new fine-tuning method could reduce their largest cost centre by 40%. A deprecation notice buries itself in a changelog and breaks an integration three weeks later. Sam needs to track all of this while also being the only person who can ship product.

#### The Coordination Gap
Paul and Sam talk every day. They share Notion, Linear, Slack, Google Drive, and three other tools added with good intentions. Despite all of it, decisions made on Tuesday evaporate by Friday. Paul promises a customer a feature Sam already deprioritised. Sam scopes work Paul told an investor was already live. Small misalignments compound into missed commitments and a product roadmap that exists in three inconsistent places at once.

They are not failing. But at least 60% of their combined working hours go toward operational overhead: status updates, tool management, chasing context, re-explaining decisions, and recovering from gaps in communication. That is time not spent building, selling, or talking to users.

This is not a Paul and Sam problem. This is the default operating condition of an early-stage startup.

---

### The Scale of the Problem
- **90%** of startups fail within 3 years
- **2.1 hrs** lost daily to context-switching
- **$18,000** avg. annual SaaS spend, early-stage
- **11+** tools in a typical founding team’s stack

Operational overhead is not a side effect of building a startup. For most early teams, it is the startup until someone finds a way to compress it. The tools exist. The integrations are fragile. The intelligence layer that sits across all of it and actually helps a founder act, not just organise, does not.

---

### The Challenge
**Build an AI-powered system that meaningfully reduces the operational and cognitive load of an early-stage founding team, so they can spend more time on the work only they can do.**

You do not need to solve everything. The best submissions will solve one or a few problems exceptionally well, with a working product that a real founder would open tomorrow morning.

The following are examples of the problem space. They are not a checklist:
- Lead tracking and outreach follow-up
- AI ecosystem tracking: model releases, framework updates, pricing changes
- Investor Q&A and due diligence preparation
- Cross-founder context sync across tools and conversations
- Accelerator and grant application drafting
- Budget forecasting and runway visibility
- Pitch deck refinement and narrative coherence
- Meeting decisions, action items, and accountability
- Customer onboarding and recurring query handling
- Contract and vendor review assistance
- API cost monitoring and tooling spend alerts
- Competitive landscape monitoring

#### A Note on the Technical Co-founder’s Specific Problem
For founders building AI products, the problem has an added dimension. The tooling landscape moves fast enough that staying current is a competitive obligation, not a nice-to-have. New model releases change cost structures overnight. Frameworks appear and mature within weeks. Deprecations break integrations silently. A solution that addresses this might look like a personal technical intelligence layer: one that monitors the founder’s specific stack, filters noise, flags what is genuinely relevant to their architecture and cost profile, and surfaces the two things worth acting on this week.

---

### Solution Scope and Constraints
Your solution should be:
- **AI-native**: The solution must not be possible without AI. Smarter automation or a better spreadsheet is not enough.
- **Functional**: A working, deployed prototype is required. A slide deck describing a product is not a submission.
- **Focused**: Addressing one problem well outperforms addressing five problems poorly.
- **Deployable**: Bonus points for deploying your solution to the cloud.

Suggested tools (not mandatory):
- Google AI Studio, Vertex AI / Gemini Enterprise Agent Platform for model access and agent building
- Firebase Studio for full-stack development and real-time data
- Google Cloud Run for containerised deployment
- Google Stitch, Antigravity for UI and experimental tooling
- Any open-source libraries, public APIs, or third-party tools

---

### Judging Criteria

| Criterion | What judges look for | Weight |
| :--- | :--- | :--- |
| **Problem Clarity** | How precisely does the team understand the user and the pain? Specificity wins over generality. | 25% |
| **AI at the Core** | Is AI essential to the solution? Would it work without it? Depth of AI integration matters. | 25% |
| **Working Demo** | Is the product deployed and functional? Can a judge use it? A live demo outweighs a polished deck. | 25% |
| **Originality** | Does the solution take an angle nobody else in the room thought to look at? | 15% |
| **Bonus: Cloud Deploy** | Solution is deployed and accessible via a public URL. | +5% |
| **Bonus: Creative Angle** | Exceptionally original interpretation of the problem space. | +5% |

---

### What to Submit
- A working demo or deployed link. This is required.
- A short written description (max 300 words): what problem you addressed, who it is for, and how the AI component works.
- A 5-minute pitch to the judging panel on Day 2, followed by Q&A.
- Disclosure of all third-party tools, APIs, and libraries used.

*The problem statement is intentionally open-ended. There is no single correct solution. The best submissions will be the ones that are most useful to a real person, built with the most intelligence, and demonstrated with the most clarity.*
