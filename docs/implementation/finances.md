# Finances & Runway Implementation

FounderPilot provides real-time financial visibility to founders who typically track their burn in disjointed spreadsheets.

## Key Components

### 1. Runway Projection Logic
The system calculates the "Survival Runway" by comparing the current cash balance against the **Net Burn Rate** (Monthly Spend - Monthly Revenue).
- **Calculation**: `Runway = Balance / (Spend - Revenue)`
- **Dynamic Updates**: Uses a React context (`AppStore`) to ensure that any change in spend (e.g., from an AI optimization) immediately reflects in the months/days of life remaining.

### 2. AI Financial Guardrails
FounderPilot monitors the "Spend Breakdown" for anomalies.
- **Example**: If Groq inference costs spike by 40%, an AI alert is generated.
- **Actionable Fixing**: Founders can "Kill Logic" directly from the dashboard, which simulates an automated API kill-switch to protect capital.

### 3. Executive PDF Reporting
Built using `jspdf` and `html2canvas`.
- **Capture**: Captures the dashboard at 3x resolution for professional clarity.
- **AI Summary**: The PDF generator includes a dynamic "Executive Summary" that translates raw numbers into a narrative for investors or co-founders.

## Why this is AI-Native
Standard accounting tools are retrospective (showing what you spent). FounderPilot is **predictive** and **active**, using AI to identify optimizations *before* the runway is exhausted.
