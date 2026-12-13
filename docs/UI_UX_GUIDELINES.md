# UI/UX Guidelines — CAM Ecosystem

**Status:** Required cross-project design standard  
**Effective:** 2026-12-13  
**Applies to:** camOS, NoteLab, LANES, CamStudio, camleinad, and future CAM ecosystem applications.

These guidelines define the minimum ergonomics, responsive behavior, and visual consistency expected across the ecosystem. Product-specific layouts may differ, but must preserve the principles below.

## 1. Mobile: reachability first

Design for one-handed use and small viewports before adapting the layout to larger screens.

- Keep primary navigation in a persistent bottom tab bar. A compact bottom navigation or equivalent thumb-reachable control must remain available on every primary app surface.
- Put the most important contextual action in the lower thumb zone, using a floating action button (FAB) where appropriate.
- Recording, playback, save, create, confirm, and other critical actions must remain immediately reachable without hunting through menus or scrolling.
- Do not place essential controls below the fold. If a workflow requires a long page, keep critical actions sticky or expose them in a persistent bottom action area.
- Respect device safe areas, including bottom home-indicator insets. Ensure controls are not obscured by browser chrome, keyboards, or system navigation.
- Use touch targets large enough for reliable operation (aim for at least 44 × 44 CSS pixels), with clear spacing between adjacent actions.
- Avoid hover-only interactions. Every action must have a touch-accessible equivalent.
- Keep navigation labels and icons understandable; do not rely on ambiguous icon-only controls.

## 2. Desktop: efficient workspace navigation

Use available screen area to support monitoring and multitasking without sacrificing clarity.

- Use a collapsible sidebar for primary navigation on desktop. Preserve a clear expanded state and a compact or collapsed state.
- Keep page or workspace headers sticky when they contain navigation, context, status, or frequently used actions.
- Use responsive CSS Grid for content and workspace composition. Define sensible minimum column widths and reflow layouts cleanly at tablet and mobile breakpoints.
- Keep high-frequency controls anchored. In tools such as DAWs, editors, and monitoring dashboards, transport, save, and other critical controls must not shift as panels or content change.
- Prevent layout shifts during loading, panel expansion, tab changes, and data updates. Reserve space for dynamic content where practical.
- Support keyboard navigation, visible focus indicators, and logical focus order. Collapsible navigation and panels must expose their expanded state accessibly.
- On tablet-sized screens, adapt the desktop shell rather than forcing a compressed desktop layout.

## 3. Visual language and interaction

Use a coherent, restrained visual system with a premium, native-feeling finish.

- Use frosted-glass surfaces selectively for navigation, overlays, floating controls, and contextual panels. Maintain sufficient contrast and provide a solid fallback when backdrop filtering is unavailable.
- Use generous, consistent corner radii, primarily extra-large (xl) and 2xl, for cards, panels, sheets, dialogs, and major controls. Avoid mixing unrelated radius scales.
- Use smooth, short micro-interactions for state changes, navigation, opening and closing panels, and feedback. Motion must communicate cause and effect rather than decorate.
- Respect the `prefers-reduced-motion` setting; provide reduced or no animation when requested by the operating system.
- Maintain readable typography, clear hierarchy, adequate contrast, and consistent spacing. Visual polish must not reduce information density where users need to monitor multiple values simultaneously.
- Use elevation, blur, borders, and shadows sparingly. Avoid excessive glow, ornamental gradients, and competing visual effects.
- Provide visible states for hover, focus, pressed, selected, disabled, loading, success, and error where relevant.

## 4. Accessibility and usability requirements

- Use semantic controls and landmarks, accessible names, and appropriate ARIA state for custom widgets.
- Do not communicate status through color alone.
- Ensure text and interactive elements meet WCAG contrast expectations.
- Keep dialogs and sheets keyboard accessible, trap focus only while modal, and return focus to the invoking control when closed.
- Validate layouts at narrow phone, large phone, tablet, laptop, and wide desktop widths, in both portrait and landscape where relevant.
- Test touch reachability, keyboard operation, zoom/reflow, and reduced-motion behavior before declaring a UI change complete.

## 5. Implementation and review checklist

Every substantial UI change should be reviewed against the following:

- [ ] Primary mobile navigation is persistent and thumb-reachable.
- [ ] Critical mobile actions are visible or sticky and never stranded below the fold.
- [ ] Touch targets and safe-area spacing are adequate.
- [ ] Desktop navigation collapses cleanly into a sidebar.
- [ ] Headers and high-frequency controls remain anchored where needed.
- [ ] CSS Grid and responsive breakpoints reflow without horizontal overflow.
- [ ] No avoidable layout shift occurs during interaction or loading.
- [ ] Frosted-glass effects preserve contrast and have fallbacks.
- [ ] Corner radii are consistent (xl/2xl for major surfaces).
- [ ] Motion is purposeful and respects reduced-motion preferences.
- [ ] Keyboard, focus, and assistive-technology states are usable.
- [ ] The change is verified at representative mobile, tablet, and desktop viewport sizes.

These guidelines are a shared baseline, not a requirement to make every product look identical. Preserve each application's workflow and information architecture while meeting the reachability, responsiveness, accessibility, and interaction standards above.
