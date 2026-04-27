# Code Style Guidelines

To keep the FounderPilot codebase clean and maintainable, please adhere to the following style rules when contributing.

## 1. Naming Conventions

- **Files and Folders**: Use `kebab-case` for all files and directories (e.g., `main-navbar.tsx`, `features-section.tsx`).
- **React Components**: Use `PascalCase` for component names (e.g., `export default function MainNavbar()`).
- **Variables and Functions**: Use `camelCase` (e.g., `const fetchUserData = () => {}`, `const isMobile = true`).
- **Interfaces/Types**: Use `PascalCase` (e.g., `type Prospect = { ... }`). Do not prefix with `I` (e.g., avoid `IProspect`).

## 2. React Best Practices

- **Functional Components**: Use functional components and hooks exclusively. No class components.
- **Client vs Server Components**: 
  - Keep components as Server Components by default for better performance.
  - Add `"use client"` at the very top of the file *only* when the component requires interactivity (useState, useEffect, onClick) or uses browser APIs.
- **Props**: Destructure props in the function signature for cleaner code: `export function Card({ title, content }: CardProps)`

## 3. Styling (Tailwind CSS)

- **Utility First**: Use Tailwind utility classes directly in the `className` attribute. Avoid writing custom CSS in `globals.css` unless absolutely necessary.
- **Class Merging**: When creating reusable components, use the `cn()` utility function (from `lib/utils.ts`) to merge Tailwind classes gracefully.
  ```tsx
  import { cn } from "@/lib/utils"
  <div className={cn("base-classes", props.className)}>...</div>
  ```
- **Aesthetic Rules**: Stick to the project's monochrome scheme. Primary buttons should be `bg-black text-white rounded-full`. Backgrounds should be white or `gray-50`. Avoid adding unapproved accent colors.

## 4. Imports and Organization

- **Absolute Imports**: Always use absolute imports with the `@/` alias for local files rather than relative paths.
  - **Good**: `import { Button } from "@/components/ui/button"`
  - **Bad**: `import { Button } from "../../components/ui/button"`
- **Import Order**: 
  1. React/Next.js imports
  2. Third-party library imports (lucide-react, framer-motion)
  3. Internal component imports
  4. Types and CSS imports

## 5. Clean Code

- **Comments**: Comment the *why*, not the *what*. If your code is complex, explain the reasoning behind it.
- **Console Logs**: Remove all `console.log()` statements before pushing to production.
