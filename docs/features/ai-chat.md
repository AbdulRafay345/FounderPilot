# AI Co-pilot Chat Documentation

The FounderPilot Chat is not a generic LLM interface. It is a **context-aware advisor** that has access to the startup's entire operational state.

## Context Injection

Every message sent to the AI includes a structured "snapshot" of the startup:
- **Events**: Current Chaos Stream feed.
- **Tasks**: What's pending and what's done.
- **Risks**: Critical threats identified by the system.

## Technical Details

- **Model**: Groq (Llama-3.3-70b-versatile).
- **System Prompt**: Instructs the AI to act as a "knowledgeable advisor" that references specific data points (e.g., "Sarah from Sequoia" or "AWS spike").

## User Value
Founders can ask high-level questions like:
- *"What should I focus on this afternoon?"*
- *"Summarize the feedback from my latest investor emails."*
- *"Based on my current burn, can I afford to hire another engineer next month?"*

The AI answers using the real-time data from the other modules.
