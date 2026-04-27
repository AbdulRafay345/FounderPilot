# AI Chat Integration (Roadmap)

**Location**: `/docs/ai-chat/overview.md`

## Future AI Chat Feature
The current MVP focuses on the Decision Engine (Briefing) and Risk Radar. However, to make this an "Operating System for Startups," the next major feature will be an interactive AI Chat.

## Vision
Unlike generic ChatGPT wrappers, the FounderPilot chat will have direct access to the `Chaos Stream` and `Risk Radar` context. 

## Proposed Functionality
- **Context-Aware Prompts**: The founder can ask, "Why did our cloud costs spike?" and the AI will reference the specific Stripe/AWS event from the Chaos Stream.
- **Task Generation**: The chat can dynamically generate new `pending` tasks in the `AppStore`. For example, "Draft an email to all silent customers" will create 5 new pending email tasks in the Briefing page.

## Implementation Plan (Draft)
1. Build an `AIContext` or modify `AppStore` to hold chat history.
2. Create `app/dashboard/chat/page.tsx` with a standard messaging interface.
3. Integrate Gemini API, passing the current `tasks`, `events`, and `risks` JSON as the system prompt to ground the AI in the startup's current state.

**Update this document as the AI Chat feature is implemented.**
