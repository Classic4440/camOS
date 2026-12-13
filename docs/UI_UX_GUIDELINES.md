# UI/UX Guidelines — CAM Ecosystem

**Status:** Mandatory cross-project design standard  
**Effective:** 2026-12-13  
**Applies to:** camOS, CamStudio, NoteLab, LANES, camleinad, and future CAM applications.  
**Design references:** Apple Human Interface Guidelines (HIG), Steven Hoober's thumb-zone research, and modern workspace patterns used by products such as Linear and Vercel.

This document is the shared implementation contract for product designers, engineers, reviewers, and AI coding agents. It establishes consistent ergonomics and interaction behavior without forcing every product into an identical information architecture. Product-specific workflows and high-density monitoring requirements must be preserved.

## 1. Reachability and thumb zones — mobile

Design mobile layouts for one-handed operation first. Treat the lower 50–60% of the usable screen as the primary action zone.

- **Primary actions MUST be placed in the bottom 50–60% of the usable screen.** This includes Save, Play, Stop, Record, Export, Confirm, Send, and the primary action for the current workflow.
- Primary actions must remain reachable without scrolling. Use a persistent bottom action bar, bottom sheet action area, floating action button (FAB), or another consistently thumb-reachable pattern.
- **Top corners are reserved for secondary actions**, such as Back, Close, Dismiss, Profile, and low-frequency overflow controls. Do not put a critical workflow action in a top corner.
- Keep the main navigation in the bottom region. Do not require users to reach the top edge to switch primary app sections.
- Account for safe-area insets, browser chrome, device gesture areas, and the on-screen keyboard. Sticky controls must not cover focused inputs or essential content.
- When a screen has dense content, preserve the action zone and let the content area scroll independently underneath persistent chrome.
- Do not hide essential actions exclusively in menus, gesture-only interactions, or hover states.
- Verify reachability on narrow phones and large phones in portrait orientation; adapt rather than merely scale the desktop layout.

## 2. Touch targets and input ergonomics

- The minimum tappable target is **44 × 44 pt** for native interfaces. For web interfaces, use a minimum hit area of **44 × 44 CSS px** as the practical baseline.
- A smaller visual icon (for example, a 20–24 px glyph) must sit inside a larger interactive hit region using padding, an invisible wrapper, or platform hit-slop.
- Keep sufficient separation between adjacent targets to reduce accidental activation. Do not satisfy the size rule by overlapping hit regions.
- Make the full intended control surface tappable, not just the icon's painted pixels.
- Provide clear pressed, selected, disabled, loading, success, and error states. Never communicate state through color alone.
- Use semantic buttons and controls with accessible names. Icon-only controls require a meaningful accessible label and, where useful, a visible tooltip on pointer devices.
- Avoid hover-only affordances; every pointer interaction must have an equivalent touch and keyboard path.

## 3. Navigation patterns

### Mobile

- Use a **Bottom Tab Bar with no more than five primary destinations**, or a floating bottom navigation bar with equivalent persistent access.
- Primary navigation MUST NOT be placed at the top of the mobile screen.
- Keep the selected destination visually obvious and provide both icon and concise label where space permits.
- Secondary navigation may use sheets, segmented controls, contextual tabs, or nested lists, but must not displace the persistent primary navigation.
- For workflows with a single dominant action, a FAB may supplement navigation; it must not obscure content or another control.

### Desktop and tablet

- Use a **collapsible left sidebar** for hierarchical or multi-section navigation. Support expanded and compact/collapsed states.
- The sidebar may float above the workspace as a translucent Liquid Glass surface when that treatment does not obstruct content or compromise contrast.
- Keep workspace identity, navigation context, and global utilities predictable as users move between sections.
- On tablet, adapt the sidebar to a compact rail, overlay drawer, or other deliberate intermediate pattern. Do not squeeze the full desktop navigation into a narrow viewport.
- Maintain keyboard navigation, visible focus, logical tab order, and accessible expanded/collapsed state.

## 4. Sticky chrome — critical controls must not scroll away

High-frequency and global controls must remain anchored while the working content scrolls.

- **DAW transport controls (Play, Stop, Record, BPM, metronome and related transport state) MUST remain sticky or fixed.**
- **Save / Save changes controls MUST remain sticky or fixed** whenever a user is editing a persistent object or document.
- **Global Search MUST remain sticky or fixed** in workspaces where it is a global navigation or command entry point.
- Other safety-critical or high-frequency controls must be evaluated using the same rule. Their position must not shift when panels, tracks, lists, or content update.
- Prefer a stable top or bottom chrome region appropriate to the workflow. On mobile, critical primary actions belong in the bottom thumb zone; do not move them to a top toolbar to satisfy a desktop pattern.
- The content region must scroll **under** persistent bars. Use an intentional stacking context, reserved layout space, and a translucent surface with `backdrop-filter: blur(...)` / `backdrop-blur` where supported.
- Use `position: sticky` or `position: fixed` as appropriate. A fixed element must have corresponding content inset/padding so the first or last content row is not permanently obscured.
- Keep sticky bars visually distinct with a subtle border, adaptive shadow, or material separation. Provide a solid/opaque fallback when backdrop blur is unavailable.
- Sticky controls must account for safe areas and must not cover text fields, validation messages, dialogs, or the on-screen keyboard.
- Avoid layout shift: reserve the chrome's dimensions before data loads and keep control positions stable across loading, empty, error, and populated states.

## 5. Visual language — Liquid Glass and minimalism

Use an Apple-inspired material system with the restraint and information clarity expected in a professional workspace.

- Use translucent materials for navigation, transport, floating controls, toolbars, and overlays. Apply backdrop blur, subtle borders, and adaptive shadows to establish hierarchy without making surfaces visually heavy.
- Treat Liquid Glass as a material treatment, not a blanket effect. Keep dense editing surfaces and data tables readable; avoid stacking multiple blurred layers unnecessarily.
- Use generous, consistent whitespace and a clear typographic hierarchy. Preserve high information density where users must monitor many values simultaneously.
- Use large rounded corners, primarily `xl` / `2xl`, for major cards, panels, sheets, dialogs, and navigation surfaces. Maintain a consistent radius scale rather than mixing arbitrary values.
- Use smooth, short transitions for navigation, panel changes, selection, and feedback. Use Framer Motion where it is already part of the product's approved stack; otherwise use the platform's existing animation system. Do not add a new animation dependency solely to satisfy this guideline.
- Motion must communicate state and spatial relationships, not decorate. Respect `prefers-reduced-motion` and provide reduced or no-motion behavior.
- Use subtle borders and adaptive shadows to maintain separation in light and dark themes. Maintain contrast over changing or moving backgrounds.
- Avoid ornamental gradients, excessive glow, and animation that competes with audio, visual monitoring, or editing tasks.

## 6. Responsive workspace behavior

- Use responsive CSS Grid and flexible layout primitives for workspace composition. Define sensible minimum widths and intentional breakpoints.
- Prevent horizontal overflow at phone and tablet widths. Reflow panels into stacked, tabbed, drawer, or sheet-based layouts where necessary.
- Keep transport, save, search, and other high-frequency controls anchored and stable while data panels resize or update.
- Preserve the user's working context when switching panels or changing viewport size. Avoid unexpected resets, jumps, or loss of scroll position.
- Reserve dimensions for asynchronous content, waveforms, charts, and media to prevent cumulative layout shift.
- Test both portrait and landscape layouts on representative phones and tablets, plus laptop and wide desktop.

## 7. Accessibility and quality requirements

- Use semantic landmarks, labels, roles, and ARIA state only where native semantics are insufficient.
- Meet WCAG contrast expectations for text, controls, focus indicators, and translucent surfaces.
- Support keyboard operation, visible focus, screen-reader names, zoom/reflow, and reduced-motion preferences.
- Dialogs and sheets must manage focus correctly, support Escape where appropriate, and return focus to the invoking control when dismissed.
- Do not use color as the sole status signal; pair it with text, iconography, or another visual cue.
- Validate touch targets with actual hit regions, not visual inspection alone.

## 8. Implementation review checklist

Every substantial UI change across the ecosystem must pass this checklist:

- [ ] Primary actions are in the lower 50–60% of the mobile usable screen and reachable without scrolling.
- [ ] Top corners contain only secondary actions such as Back, Close, or Profile.
- [ ] Mobile primary navigation is bottom-positioned and contains no more than five primary destinations.
- [ ] Native hit targets are at least 44 × 44 pt; web hit targets are at least 44 × 44 CSS px.
- [ ] Smaller visual icons have expanded hit regions and adequate spacing.
- [ ] Desktop/tablet hierarchical navigation uses a collapsible left sidebar or deliberate tablet adaptation.
- [ ] Transport, Save, and Global Search remain sticky/fixed wherever applicable.
- [ ] Content scrolls under persistent chrome without being obscured; safe areas and keyboard are respected.
- [ ] Translucent controls use blur, subtle borders, and adaptive shadows with a readable fallback.
- [ ] Major surfaces use a consistent xl/2xl radius scale and generous but purposeful spacing.
- [ ] Transitions are smooth and purposeful; reduced-motion preferences are honored.
- [ ] Responsive layouts avoid horizontal overflow and prevent avoidable layout shift.
- [ ] Keyboard, focus, contrast, screen-reader, and touch behavior have been checked.
- [ ] The result has been inspected on representative mobile, tablet, laptop, and wide desktop viewports.

## 9. Reference material

Use these sources as design references; this ecosystem standard remains the implementation contract where product-specific constraints require a documented adaptation.

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) — platform conventions, layout, navigation, materials, controls, and accessibility.
- [Apple Design — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) — inclusive interaction and accessible control behavior.
- [Steven Hoober — How Do Users Really Hold Mobile Devices?](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) — observed one-handed and two-handed mobile grip patterns informing reachability.
- [Linear](https://linear.app/) and [Vercel](https://vercel.com/) — modern workspace patterns for persistent navigation, dense information architecture, and focused interaction.

The standard is mandatory across CAM products. Any exception must be explicit, justified by the product workflow or platform constraint, and reviewed rather than silently weakening the baseline.
