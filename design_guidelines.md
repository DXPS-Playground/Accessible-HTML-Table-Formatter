# Design Guidelines: Accessible Table-to-Card Playground

## Design Approach

**Selected Approach**: Design System-Based (Developer Tool Pattern)

**Rationale**: This is a utility-focused developer tool similar to JSFiddle, CodePen, and Chrome DevTools. The interface prioritizes function, clarity, and usability over visual storytelling. Drawing from Material Design and modern code editor conventions.

**Key References**:
- JSFiddle/CodePen: Split-pane editor layouts with live previews
- VS Code: Professional code editor aesthetics and dark mode implementation
- Chrome DevTools: Technical interface hierarchy and information density
- Linear: Clean, functional UI with excellent typography

**Core Principles**:
1. **Clarity First**: Every control and preview must be immediately understandable
2. **Visual Hierarchy**: Code, controls, and previews must be clearly separated
3. **Developer-Friendly**: Dark mode optimized for extended use
4. **Accessibility as Content**: Accessibility features are primary UI elements, not afterthoughts

---

## Color Palette

### Dark Mode (Primary)
**Background Layers**:
- App Background: `220 15% 12%` (deep slate)
- Panel Background: `220 15% 16%` (editor/preview containers)
- Surface Elevated: `220 15% 20%` (dropdowns, modals)
- Border: `220 15% 25%` (subtle dividers)

**Interactive Elements**:
- Primary Action: `217 91% 60%` (blue - Run/Transform buttons)
- Primary Hover: `217 91% 65%`
- Success: `142 71% 45%` (green - successful transforms)
- Warning: `38 92% 50%` (amber - accessibility hints)
- Error: `0 84% 60%` (red - errors/missing elements)

**Text**:
- Primary Text: `220 15% 95%`
- Secondary Text: `220 10% 70%`
- Muted Text: `220 10% 50%`

### Light Mode (Secondary)
**Background Layers**:
- App Background: `220 15% 98%`
- Panel Background: `220 15% 100%`
- Surface Elevated: `220 15% 96%`
- Border: `220 10% 88%`

**Interactive Elements**: Same hues as dark mode, adjusted lightness for contrast
- Primary Action: `217 91% 50%`
- Success: `142 71% 40%`
- Warning: `38 92% 45%`
- Error: `0 84% 50%`

**Text**:
- Primary Text: `220 20% 15%`
- Secondary Text: `220 15% 40%`
- Muted Text: `220 10% 55%`

---

## Typography

**Font Families**:
- **UI Text**: Inter (from Google Fonts)
- **Code/Monospace**: "JetBrains Mono" or "Fira Code" (from Google Fonts)

**Scale & Usage**:
- **App Title**: text-xl (20px), font-semibold - "Accessible Table-to-Card Playground"
- **Section Headers**: text-base (16px), font-medium - "HTML", "CSS", "JavaScript", "Normal Preview", "Responsive Alternative"
- **Controls/Labels**: text-sm (14px), font-medium - buttons, dropdown labels
- **Body Text**: text-sm (14px), font-normal - help text, announcements
- **Code Editors**: text-sm (14px), font-mono, line-height-relaxed
- **Hints/Captions**: text-xs (12px), font-normal - inline guidance

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, mb-8)

**Grid Structure**:
- **Top Bar** (h-16): App title, Run button, theme toggle
- **Editor Section** (h-64 to h-80): Three-column grid for HTML/CSS/JS editors
- **Control Bar** (h-20): Dropdown for pattern selection, Transform button, help toggle
- **Preview Section** (flex-1): Two-column split for Normal and Responsive previews
- **Status Bar** (h-12): ARIA live region for announcements, table count

**Responsive Breakpoints**:
- Desktop (default): Full split-pane layout
- Tablet (md: <1024px): Stack editors vertically, maintain side-by-side previews
- Mobile (<768px): Single column stack - not primary use case but should be functional

**Container Strategy**:
- Full viewport application: `h-screen flex flex-col`
- No max-width constraints - use full available space
- Resizable panes for editor/preview sections (optional enhancement)

---

## Component Library

### A. Editors & Code Display
**Code Editor Panes**:
- Background: Panel Background color
- Border: 1px solid Border color
- Border-radius: rounded-lg (8px)
- Padding: p-4
- Syntax highlighting: Use CodeMirror default "material-darker" theme for dark mode, "default" for light
- Line numbers: Muted text color

**Editor Headers**:
- Height: h-12
- Background: slightly darker than editor body
- Label text: font-medium, Primary Text color
- Border-bottom: 1px solid Border

### B. Controls & Actions

**Primary Buttons** (Run, Transform):
- Background: Primary Action color
- Text: white, font-medium
- Padding: px-6 py-2.5
- Border-radius: rounded-md (6px)
- Hover: Primary Hover color with subtle shadow
- Focus: 2px ring in Primary color at 50% opacity
- Disabled: opacity-50, cursor-not-allowed

**Dropdown Selector** (Pattern Selection):
- Height: h-10
- Background: Surface Elevated
- Border: 1px solid Border
- Border-radius: rounded-md
- Padding: px-4
- Text: text-sm, Primary Text
- Chevron icon: Muted Text
- Focus: 2px ring in Primary color

**Icon Buttons** (Help, Theme Toggle):
- Size: w-10 h-10
- Background: transparent, hover to Surface Elevated
- Icon: Muted Text, hover to Primary Text
- Border-radius: rounded-md
- Focus ring: 2px in Primary color

### C. Preview Containers

**Preview Frames**:
- Background: white (for content rendering)
- Border: 2px solid Border color
- Border-radius: rounded-lg
- Container background: Panel Background
- Header bar showing "Normal Preview" or "Responsive Alternative (≤600px)"

**Preview Headers**:
- Height: h-10
- Background: Surface Elevated
- Text: text-sm font-medium, Secondary Text
- Icon indicator: Blue dot for "Normal", Orange dot for "Responsive"

**Responsive Preview Constraints**:
- Fixed max-width: 600px
- Centered within container
- Visible boundary to show mobile viewport
- Optional: device frame mockup (subtle)

### D. Information & Feedback

**Help Panel** (toggleable sidebar):
- Width: w-80
- Background: Panel Background
- Border-left: 1px solid Border
- Padding: p-6
- Sections with headings (text-base font-semibold)
- Bulleted lists for best practices
- Code examples: inline code with monospace font

**ARIA Live Region** (Status Bar):
- Background: Surface Elevated
- Border-top: 1px solid Border
- Padding: px-6 py-3
- Icon: Success/Warning/Error color based on message type
- Text: text-sm, Primary Text
- Animation: Subtle fade-in when content updates (respect prefers-reduced-motion)

**Accessibility Hints** (inline warnings):
- Background: Warning color at 10% opacity
- Border-left: 3px solid Warning color
- Padding: p-4
- Icon: Warning triangle
- Text: text-sm, includes actionable guidance
- Close button: small "x" icon

**Error Messages**:
- Background: Error color at 10% opacity
- Border-left: 3px solid Error color
- Same padding/structure as hints
- Clear description and suggested fix

### E. Navigation & Structure

**Top Bar**:
- Background: Panel Background
- Border-bottom: 2px solid Border
- Padding: px-6
- Flex layout: Title left, controls right
- Shadow: subtle shadow-sm

**Section Dividers**:
- Horizontal dividers: 1px solid Border
- Vertical dividers: 1px solid Border (between preview panes)
- Resizable handles: 4px wide, hover to Primary color

---

## Interaction & Animation

**Animation Philosophy**: Minimal, purposeful, respects `prefers-reduced-motion`

**Permitted Animations**:
- Button hover: 150ms ease for color transitions
- Live region updates: 200ms fade-in
- Dropdown open: 150ms ease slide-down
- Panel resize: Smooth dragging with 0ms transition during drag

**Focus Indicators**:
- Always visible: 2px solid ring in Primary color
- Offset: 2px from element
- Border-radius matches element

**Loading States**:
- Run/Transform buttons: Spinner icon replacing text, button disabled
- Preview frames: Subtle loading skeleton or "Rendering..." text

---

## Accessibility Implementation

**Keyboard Navigation**:
- Tab order: Top bar → Editors → Controls → Previews → Status bar → Help panel
- Arrow keys: Navigate between accordion triggers (if implemented)
- Enter/Space: Activate buttons and toggles
- Escape: Close help panel or dropdowns

**Screen Reader Support**:
- All controls labeled with aria-label or visible text
- Preview iframes have descriptive title attributes
- Live region updates announce transformation results
- Help panel marked as complementary landmark

**Color Contrast**:
- All text meets WCAG AA: 4.5:1 minimum
- Interactive elements: 3:1 against background
- Disabled states: clearly distinguishable but meet 3:1

**Focus Management**:
- Never remove focus outline
- Transform action doesn't steal focus from current element
- Help panel toggle returns focus to trigger on close

---

## Special Considerations

**No Hero Images**: This is a tool interface, not a marketing page. No decorative imagery.

**Code Syntax Colors**: Use established theme conventions (keywords blue, strings green, comments gray)

**Table Preview Styling**: Transformed tables maintain clear visual hierarchy with proper spacing, borders, and card patterns that demonstrate the accessibility transformations effectively

**Mobile Patterns Display**: Each transformation (Cards, Accordion, etc.) uses distinct visual styling to clearly differentiate patterns in the Responsive preview

**Multi-Table Support**: Visual indicators (badges or counts) when multiple tables are detected and transformed

---

## Implementation Notes

- Use CDN for CodeMirror: `<link href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.css">`
- Icons: Font Awesome via CDN for UI controls (play, transform, help, theme icons)
- Default to dark mode with light mode toggle in top bar
- All interactive elements have `:focus-visible` styles
- Preserve consistent spacing using the defined primitives (2, 4, 6, 8, 12, 16)