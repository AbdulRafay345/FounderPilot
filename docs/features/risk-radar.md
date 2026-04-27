# Founder Risk Radar

**Location**: `app/dashboard/page.tsx` (Notifications Panel)

## Overview
The Risk Radar acts as an ongoing health check for the startup. While the Chaos Stream is raw data, the Risk Radar is the synthesized "Business Risk."

## Risk Levels
Risks are categorized into three distinct levels:
1. **Critical** (🔴): Immediate danger to business operations (e.g., Broken deployments, server downtime).
2. **Warning** (🟡): Impending issues that require attention soon (e.g., Overdue investor follow-ups, silent customers).
3. **OK** (🟢): Systems functioning normally (e.g., Customer health is good).

## Integration with Briefing
The Risk Radar is heavily integrated with the Daily Briefing. 
- A "Critical" risk will usually spawn a "Pending Task" in the Briefing.
- When the task is completed via the Briefing (e.g., `completeTask('t2')`), the `AppStore` automatically calls `resolveRisk('r1')`, clearing the Critical Alert from the dashboard.

## UI Guidelines
- In the new monochrome layout, we avoid bright solid background blocks.
- Risks are displayed as compact list items with a thin, colored left border (`w-1 bg-red-500`).
- Users can manually dismiss a risk by hovering over it and clicking the "Dismiss" button.
