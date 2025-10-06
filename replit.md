# Accessible Table-to-Card Playground

## Overview

A single-page developer playground for testing and comparing responsive table transformation patterns at mobile breakpoints (≤600px). The tool helps developers convert HTML tables into mobile-friendly layouts while preserving WCAG 2.1 AA accessibility compliance and screen reader semantics. Similar to JSFiddle or CodePen, it provides live code editing with dual preview modes—one showing normal rendering and another displaying mobile-optimized transformations.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**October 6, 2025:**
- **Reorganized UI with menu-based navigation**: Split the application into two separate pages for better screen space utilization
  - **Code Editor page** (`/`): Contains all code editors (HTML, CSS, JavaScript) with accessibility hints
  - **Transform page** (`/transform`): Contains transform controls, device controls, and preview section
  - Navigation menu in header with "Code Editor" and "Transform" buttons
  - State persistence using localStorage ensures code is shared between pages
- **Editor layout improvements**: When only one editor is selected, it now takes 100% width for maximum editing space
  - 1 editor: Full width layout
  - 2 editors: Side-by-side grid (2 columns)
  - 3 editors: Three-column grid
- Updated code editor defaults: Only HTML editor is shown by default (CSS and JS unchecked)
- Reordered Code Editor windows to match checkbox order: HTML, CSS, JavaScript, Preview
- Added Preview/Source (HTML) toggle: Users can now switch between viewing the rendered preview or the HTML source code
- Added Normal/Transformed View toggle switch: Single toggle to switch between original and transformed views
  - Implemented as a toggle switch (Normal on left, Transformed on right)
  - Normal View: Shows original HTML/CSS/JS code
  - Transformed View: Shows transformed output after applying a mobile pattern
- Enhanced device selector dropdown: Added dimensions to each device option (e.g., "iPhone 12 Pro (390 × 844)")
- Added live width display: Current preview width is shown at the top of the preview window with "Width:" label and updates dynamically when device changes or rotates
- **Accessibility panel enhancements**: 
  - Panel now always visible at bottom of Code Editor page
  - Shows green success message "No accessibility issues found" when all checks pass
  - Fixed issues display smooth animation: turn green with checkmark icon (1s transition), then auto-remove after 3s
  - Each issue has unique ID for accurate fix detection
- **Configuration Panel for Custom Field Mappings**: 
  - New "Configure Layout" button on Transform page (enabled when a pattern is selected)
  - Side panel appears to the right of the device preview window and can be toggled on/off
  - "Expand" button in side panel opens larger full-screen view for easier editing
  - Drag-and-drop interface to customize how table columns map to mobile card sections
  - Four configurable zones: Header, Primary Content, Secondary Content, Footer
  - Supports reordering fields within zones
  - Field mappings persist and apply immediately to transformations
  - Visual mobile card layout template shows structure
  - Works with all mobile transformation patterns
- **Enhanced Export Code Dialog with Format Code Buttons**:
  - Added "Format Code" button (green styling with wand icon) to each tab in Export Code dialog (HTML, CSS, JavaScript)
  - Formatting is applied on-demand when button is clicked, showing formatted version in preview
  - Format state resets when dialog reopens, always showing unformatted code first
  - Copy button uses formatted version if available, otherwise copies unformatted code
  - HTML formatter: Adds proper indentation and line breaks while preserving short inline elements
  - CSS formatter: Adds line breaks and indentation to rules and properties
  - JavaScript formatter: Adds basic line breaks for better readability
- **Universal Configure Layout Support**:
  - Configure Layout button now enabled for all mobile transformation patterns (not just Card List)
  - Caption field included in configuration options (appears when table has a `<caption>` element)
  - Caption is hidden by default in mobile patterns and only displays when explicitly added to custom field mapping
  - All patterns support custom field mapping:
    - CSS Stacked: Filters visible fields based on mapping, hides unmapped fields. Caption hidden by default, shown only when mapped.
    - Card List: Full custom mapping with header, primary, secondary, and footer zones. Caption can be placed in any zone.
    - Details/Summary: First field becomes summary, rest appear in collapsible content. Caption can be used as summary or content.
    - Accordion Rows: First field becomes accordion button, rest appear in panel. Caption can be used as button or panel content.
    - Two-Column Cards: Fields displayed in two-column grid layout. Caption can appear in any position.
    - Horizontal Scroll: Custom mapping controls which columns appear in scrollable table. Caption hidden by default, shown only when mapped.
    - Gallery + Facts: Custom mapping determines which fields display in card layout. Caption can appear in any card section.
  - Caption is a virtual field representing the table's caption element, available for all patterns through custom field mapping

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript (no build framework, uses Vite for bundling)
- Wouter for client-side routing
- TanStack Query v5 for server state management
- Tailwind CSS with custom design system
- Radix UI components for accessible primitives
- shadcn/ui component library (New York style variant)

**Design System:**
- Developer tool-focused UI pattern (inspired by VSCode, Chrome DevTools, Linear)
- Dark mode primary with light mode support
- Custom color palette based on HSL values with CSS variables
- Typography: Inter for UI text, JetBrains Mono for code
- Accessibility-first approach with WCAG 2.1 AA compliance

**Core UI Components:**
- **CodeEditor**: Plain textarea-based editors for HTML, CSS, JavaScript (no syntax highlighting library by default)
- **PreviewFrame**: Iframe-based live preview rendering with configurable max-width
- **PatternSelector**: Dropdown for selecting mobile transformation patterns
- **HelpPanel**: Collapsible accessibility guidance sidebar
- **LiveRegion**: ARIA live region for screen reader announcements
- **AccessibilityHint**: Visual warnings for accessibility issues

**State Management:**
- Local component state for editor content and UI controls
- No global state management library
- Query client for potential API interactions (configured but minimal usage)

**Mobile Transformation Patterns:**
1. CSS Stacked (preserves table semantics with responsive CSS)
2. Card List (DOM transformation)
3. Details/Summary (collapsible rows)
4. Accordion Rows
5. Horizontal Scroll with sticky columns
6. Two-Column Cards
7. Gallery + Facts

**Key Features:**
- Three-editor layout (HTML, CSS, JS)
- Dual preview system: Normal and Responsive (≤600px)
- Non-destructive transformations (never modifies source code)
- Auto-labeling: Derives `data-label` attributes from `<th>` headers for CSS-based stacking
- Multi-table support on single page
- Theme toggle (dark/light mode)

### Backend Architecture

**Technology Stack:**
- Express.js server
- Node.js runtime with ES modules
- Vite middleware for development HMR

**Server Structure:**
- Minimal API surface (routes in `server/routes.ts`)
- Custom request/response logging middleware
- Development-only Vite integration with middleware mode
- Production static file serving

**Storage Layer:**
- In-memory storage implementation (`MemStorage`)
- Interface-based design (`IStorage`) for future database swapping
- Basic user CRUD operations (currently unused by application)
- Prepared for Drizzle ORM integration with PostgreSQL

**Session Management:**
- Express session configuration present but not actively used
- Connect-pg-simple for PostgreSQL session store (configured but dormant)

### External Dependencies

**UI Component Libraries:**
- Radix UI: Headless accessible components (accordion, dialog, dropdown, select, tabs, toast, tooltip, etc.)
- shadcn/ui: Pre-styled component patterns built on Radix
- Lucide React: Icon library
- CMDK: Command palette component
- Embla Carousel: Carousel functionality
- Vaul: Drawer component

**Utility Libraries:**
- class-variance-authority: CSS variant management
- clsx + tailwind-merge: Conditional className handling
- date-fns: Date formatting and manipulation
- react-hook-form + zod: Form validation (via @hookform/resolvers)

**Build Tools:**
- Vite: Development server and production bundler
- esbuild: Server-side bundling
- TypeScript: Type checking (noEmit mode)
- PostCSS with Tailwind CSS and Autoprefixer

**Database (Configured but Inactive):**
- Drizzle ORM: Type-safe database toolkit
- @neondatabase/serverless: Neon serverless PostgreSQL driver
- drizzle-zod: Schema validation integration
- Database schema defined in `shared/schema.ts` (users table only)

**Development Tools:**
- @replit/vite-plugin-runtime-error-modal: Runtime error overlay
- @replit/vite-plugin-cartographer: Replit-specific dev tooling
- @replit/vite-plugin-dev-banner: Development banner

**Notable Architectural Decisions:**
1. **No framework lock-in**: Vanilla React with minimal abstractions for maximum control
2. **Iframe isolation**: Preview rendering isolated from main application for security and style encapsulation
3. **Non-destructive transforms**: Original code never modified; transformations applied only to preview layer
4. **Accessibility as primary feature**: Not an afterthought; hints and live regions are core UI elements
5. **Developer-first UX**: Professional tooling aesthetic over consumer-friendly design