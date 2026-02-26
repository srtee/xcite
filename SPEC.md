# Xcite Me! - Academic Citation Extractor

## Project Overview
- **Project name**: Xcite Me!
- **Type**: Single-page web application
- **Core functionality**: Extract and highlight academic citations from text input, display them in a sortable list
- **Target users**: Students, researchers, academics reviewing literature

## UI/UX Specification

### Layout Structure

**Initial State (Entry)**
- Centered container (max-width: 800px)
- Large textarea (min-height: 400px) taking up most of viewport
- "Xcite Me!" button centered below textarea
- Minimal, focused interface

**Two-Pane State**
- Split view: 50% left / 50% right
- Full viewport height
- Left pane: Scrollable text with highlighted citations
- Right pane: Scrollable citation list
- "New Search" button in top-right corner to reset

### Visual Design

**Color Palette**
- Background: `#0d1117` (deep navy-black)
- Surface: `#161b22` (dark card background)
- Border: `#30363d` (subtle borders)
- Primary text: `#e6edf3` (off-white)
- Secondary text: `#8b949e` (muted gray)
- Accent: `#f0883e` (warm amber/orange)
- Highlight background: `rgba(240, 136, 62, 0.2)` (amber tint)
- Highlight border: `#f0883e` (amber)
- Citation list hover: `#21262d`

**Typography**
- Font family: `"Literata", Georgia, serif` for body text (academic feel)
- Font family: `"JetBrains Mono", monospace` for UI elements
- Heading: 28px bold
- Body text: 16px, line-height 1.7
- Citation list: 14px

**Spacing**
- Container padding: 32px
- Element gaps: 16px
- Citation list item padding: 12px 16px

**Visual Effects**
- Button hover: scale(1.02) with glow effect
- Highlighted citations: subtle pulse animation on hover
- Smooth fade transition between states (300ms)
- Citation list items: slide-in highlight when focused
- Subtle box-shadow on cards

### Components

**Textarea (Entry)**
- Full width, min-height 400px
- Placeholder text: "Paste your academic text here..."
- Dark background with subtle border
- Focus state: amber border glow

**Action Button**
- Large, prominent "Xcite Me!" text
- Amber background with dark text
- Hover: slight scale + glow
- Active: pressed effect

**Left Pane - Highlighted Text**
- Preserves original paragraph structure
- Citations wrapped in `<mark>` tags with special styling
- Citations clickable (cursor pointer)
- Smooth scroll behavior

**Right Pane - Citation List**
- Each entry shows: Author(s), Year
- Sorted alphabetically by author, then by year
- Currently selected citation highlighted
- Click to scroll into view with animation

**Reset Button**
- Small, top-right positioned
- Ghost button style
- "New Search" text with reset icon

## Functionality Specification

### Core Features

1. **Citation Detection**
   - Pattern: `(Author, Year)` or `(Author et al., Year)`
   - Handle multiple authors: `(Author1 & Author2, Year)` or `(Author1, Author2, & Author3, Year)`
   - Handle multiple citations in one parens: `(Smith, 2020; Jones, 2019)`
   - Case insensitive matching

2. **Citation Extraction**
   - Parse all citations from input text
   - Normalize for sorting (remove extra spaces, lowercase for comparison)
   - Handle duplicates (show once in list)

3. **Sorting Logic**
   - Primary: Alphabetical by first author's last name
   - Secondary: By year (ascending)
   - Format display: "Author (Year)"

4. **Interaction**
   - Click highlighted citation → scroll right pane to that entry
   - Right pane entry visually highlighted when selected
   - Clicking different citation updates selection

### User Flows

1. User pastes text into textarea
2. Clicks "Xcite Me!"
3. View transitions to split pane
4. Left shows text with amber-highlighted citations
5. Right shows sorted citation list
6. Click any citation to sync views
7. Click "New Search" to reset

### Edge Cases
- No citations found: Show message "No citations found"
- Empty input: Disable button or show validation
- Very long text: Both panes scroll independently
- Duplicate citations: Show once in list, highlight all instances

## Acceptance Criteria

1. ✓ Entry view shows large textarea and button
2. ✓ Clicking button transitions to two-pane view
3. ✓ Citations like (Smith, 2015) are highlighted in amber
4. ✓ Right pane shows all citations sorted alphabetically then by year
5. ✓ Clicking a citation in left pane scrolls right pane to that entry
6. ✓ Selected citation in right pane is visually distinct
7. ✓ "New Search" returns to entry view
8. ✓ Works with various citation formats (et al., multiple authors, semicolons)
9. ✓ Responsive: works on different screen sizes
