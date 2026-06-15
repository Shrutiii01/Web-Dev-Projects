# Code Complexity Analyzer

A professional browser-based static code analysis platform that calculates cyclomatic complexity, generates maintainability scores, visualizes complexity hotspots through interactive heatmaps, and provides actionable code quality insights — all running entirely client-side.

---

## Features

- **Cyclomatic Complexity Analysis** — Measures code complexity based on decision points, branching, loops, and logical operators
- **Maintainability Index** — Calculates a 0–100 score based on complexity, code volume, function count, and nesting depth
- **Interactive Heatmap** — Line-level complexity visualization with color-coded indicators (green → yellow → orange → red)
- **Function Complexity Ranking** — Sortable table showing per-function complexity, risk level, and maintainability scores
- **Code Quality Insights** — Automated recommendations including refactoring suggestions, maintainability alerts, and positive feedback
- **Export Reports** — Download full analysis as JSON
- **Multi-Language Support** — JavaScript, TypeScript, Python, Java, C, C++, C#, Go, and Rust
- **No Dependencies** — Pure HTML, CSS, and JavaScript with zero external libraries or build tools

---

## Cyclomatic Complexity Theory

Cyclomatic complexity is a software metric developed by Thomas J. McCabe in 1976. It measures the number of linearly independent paths through a program's source code.

### Calculation Formula

```
M = 1 + Σ (decision points)
```

Where each decision point adds 1 to the base complexity:

| Construct | Complexity Increment |
|-----------|---------------------|
| Base | 1 |
| `if` statement | +1 |
| `else if` | +1 |
| `switch` / `case` | +1 per case |
| `catch` block | +1 |
| `for` loop | +1 |
| `while` loop | +1 |
| `do while` loop | +1 |
| `foreach` / `for...of` | +1 |
| `&&` (logical AND) | +1 |
| `||` (logical OR) | +1 |
| Ternary `? :` | +1 |

### Complexity Categories

| Score | Category | Risk |
|-------|----------|------|
| 1–5 | Low | Maintainable |
| 6–10 | Moderate | Monitor Regularly |
| 11–20 | High | Needs Refactoring |
| 21+ | Very High | Urgent Refactoring |

---

## Maintainability Index Calculation

The maintainability score (0–100) is computed using four weighted factors:

1. **Cyclomatic Complexity (35%)** — Higher complexity reduces maintainability
2. **Lines of Code (20%)** — Larger files are harder to maintain
3. **Function Count (20%)** — More functions can improve or hurt maintainability depending on organization
4. **Nesting Depth (25%)** — Deeper nesting reduces readability

### Score Categories

| Score | Rating |
|-------|--------|
| 85–100 | Excellent |
| 70–84 | Good |
| 50–69 | Moderate |
| Below 50 | Poor |

---

## Complexity Heatmap System

The heatmap provides line-level complexity visualization:

- **Green (Low)** — Lines with no complexity weight (0 decision points)
- **Yellow (Moderate)** — Lines with 1 decision point
- **Orange (High)** — Lines with 2–3 decision points
- **Red (Extreme)** — Lines with 4+ decision points

Hover over any line to see the detailed breakdown of detected constructs, including branching statements, loops, and logical operators contributing to the weight.

---

## Static Analysis Methodology

The analysis engine uses language-aware regex pattern matching with comment and string literal stripping to avoid false positives:

1. **Preprocessing** — Remove comments and string contents to prevent matching code within strings or comments
2. **Pattern Detection** — Apply language-specific regex patterns for each construct type
3. **Weight Calculation** — Count occurrences of each pattern in the cleaned code
4. **Aggregation** — Sum weights with base complexity to compute cyclomatic complexity
5. **Heatmap Generation** — Map complexity weights back to individual source lines

---

## Code Quality Metrics

| Metric | Description |
|--------|-------------|
| Cyclomatic Complexity | Total decision points + 1 |
| Maintainability Score | 0–100 weighted composite |
| Risk Level | Low / Moderate / High / Critical |
| Technical Debt | Negligible / Low / Moderate / High |
| Function Count | Number of detected function definitions |
| Branch Count | Total if, else if, switch, case, catch |
| Loop Count | Total for, while, do-while, foreach |
| Nesting Depth | Maximum brace/paren/indent nesting |

---

## Accessibility Features

- **Keyboard Navigation** — All interactive elements are focusable and operable via keyboard (Ctrl+Enter to analyze)
- **ARIA Labels** — Landmarks, regions, and dynamic content have appropriate ARIA attributes
- **Screen Reader Support** — Status updates use `aria-live` regions; data tables have proper `role` and header attributes
- **Reduced Motion** — `prefers-reduced-motion` media query disables animations
- **High Contrast** — `prefers-contrast: high` media query increases border and text contrast

---

## Local Deployment Guide

```bash
# Clone the repository
git clone <repository-url>

# Navigate to the project directory
cd "Code Complexity Analyzer"

# Open directly in browser (no server required)
start index.html
```

No build tools, package managers, or server setup required. The application runs entirely in the browser.

---

## Project Structure

```
Code Complexity Analyzer/
  index.html        Main application layout
  style.css         Visual design system and layout
  script.js         Analysis engine and UI logic
  README.md         Documentation
  project.json      Project metadata
  thumbnail.svg     Project thumbnail
```

---

## Author

**Shruti Narsulwar** — [@Shrutiii01](https://github.com/Shrutiii01)
