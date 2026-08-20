# Accessibility Audit Report

**Audit ID:** entire_app_20260406
**Date:** 2026-04-06
**Target:** src/ (entire application — 25 UI files)
**WCAG Level:** AA
**Standard:** WCAG 2.1

## Executive Summary

**Compliance Status:** Needs Improvement

| Severity | Count | % of Issues |
| -------- | ----- | ----------- |
| Critical | 3     | 14%         |
| Serious  | 8     | 38%         |
| Moderate | 6     | 29%         |
| Minor    | 4     | 19%         |

**Criteria Checked:** 38
**Criteria Passed:** 27 (71%)
**Files Audited:** 25

**Positives noted:**
- `lang="uz"` is set on `<html>` element
- `prefers-reduced-motion` is respected in `globals.css`
- `:focus-visible` ring is globally defined
- Icon buttons consistently use `aria-label`
- Decorative icons use `aria-hidden="true"`
- Font size ≥16px on inputs (prevents iOS zoom)
- `viewport` allows user scaling (`maximumScale: 5`)
- Error messages use `role="alert"` (LoginForm)

---

## Critical Issues (Must Fix)

These issues prevent users with disabilities from using the interface.

### Issue 1: WelcomePopup modal lacks focus trap and dialog semantics

**WCAG Criterion:** 2.4.3 — Focus Order (Level A), 2.1.2 — No Keyboard Trap (Level A)
**Severity:** Critical
**Location:** `src/components/layout/WelcomePopup.tsx:134`
**Element:** `<div className="fixed inset-0 z-[501] ...">`

**Problem:**
The welcome popup modal has no `role="dialog"`, no `aria-modal="true"`, and no focus trapping. When the popup opens, keyboard focus remains behind the modal. Users can Tab into the page behind the overlay. There is also no Escape key handler.

**Impact:**
Screen reader users won't know a dialog is open. Keyboard users can interact with hidden content behind the modal.

**Remediation:**

```tsx
// Before
<div className="fixed inset-0 z-[501] flex items-center justify-center p-4 pointer-events-none">
  <div className="relative bg-white rounded-[24px] ..." onClick={(e) => e.stopPropagation()}>

// After
<div
  className="fixed inset-0 z-[501] flex items-center justify-center p-4 pointer-events-none"
  role="dialog"
  aria-modal="true"
  aria-label={copy.heroTitleTop + " " + copy.heroTitleBottom}
>
  <div className="relative bg-white rounded-[24px] ..." onClick={(e) => e.stopPropagation()}>
```

Additionally:
1. Add Escape key handler to close the popup
2. Trap focus within the modal (focus first interactive element on open, cycle Tab within)
3. Restore focus to previously focused element on close

**Testing:**
- Manual: Tab through popup — focus should not leave the dialog
- Automated: `axe-core` will flag missing dialog role

---

### Issue 2: Gallery cells use `<div onClick>` without keyboard access

**WCAG Criterion:** 2.1.1 — Keyboard (Level A)
**Severity:** Critical
**Location:** `src/components/venues/DetailContent.tsx:124-129`
**Element:** `<div onClick={onClick} className="relative cursor-pointer ...">`

**Problem:**
`GalleryCell`, `MobileGalleryCarousel` image slides, and the hero cell all use `<div>` elements with `onClick` handlers but no `role="button"`, `tabIndex`, or `onKeyDown`. These are completely inaccessible to keyboard users.

**Impact:**
Keyboard and screen reader users cannot open the lightbox or navigate the gallery.

**Remediation:**

```tsx
// Before
<div onClick={onClick} className={`relative cursor-pointer overflow-hidden group ${className}`}>

// After
<div
  role="button"
  tabIndex={0}
  onClick={onClick}
  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
  aria-label={alt}
  className={`relative cursor-pointer overflow-hidden group ${className}`}
>
```

Apply the same pattern to:
- `MobileGalleryCarousel` image divs (`DetailContent.tsx:226`)
- Hero cell div (`DetailContent.tsx:329-336`)
- `moreOverlay` div (`DetailContent.tsx:310-323`)

**Testing:**
- Manual: Try to open any gallery image using only the keyboard
- Automated: axe-core detects clickable divs without roles

---

### Issue 3: Mobile menu overlay lacks dialog semantics and focus trap

**WCAG Criterion:** 2.4.3 — Focus Order (Level A), 1.3.1 — Info and Relationships (Level A)
**Severity:** Critical
**Location:** `src/components/layout/Header.tsx:158`
**Element:** `<div className="fixed inset-0 z-[200] md:hidden">`

**Problem:**
The mobile menu slides in but has no `role="dialog"`, no `aria-modal="true"`, and no focus trapping. Focus can escape to the page behind the panel. The Escape key handler exists (good), but dialog role and trap are missing.

**Impact:**
Screen reader users won't detect the menu is open. Keyboard users can tab behind the panel.

**Remediation:**

```tsx
// Before
<div className="fixed inset-0 z-[200] md:hidden">

// After
<div
  className="fixed inset-0 z-[200] md:hidden"
  role="dialog"
  aria-modal="true"
  aria-label={copy.menuTitle}
>
```

Add focus trap and auto-focus the close button or first nav link on open.

**Testing:**
- Manual: Open mobile menu, Tab through it — focus should cycle within
- Automated: axe-core will flag overlay without dialog role

---

## Serious Issues

These issues create significant barriers for some users.

### Issue 4: No `<main>` landmark on public pages

**WCAG Criterion:** 1.3.1 — Info and Relationships (Level A), 2.4.1 — Bypass Blocks (Level A)
**Severity:** Serious
**Location:** `src/app/[locale]/page.tsx:27`
**Element:** Page-level structure

**Problem:**
Public pages render `<Header /> <ListingContent /> <Footer />` in a fragment. There is no `<main>` landmark wrapping the page content. Screen reader users rely on landmarks to navigate efficiently.

**Remediation:**

```tsx
// Before
return (
  <>
    <Header />
    <ListingContent venues={venues} inlineAd={inlineAd} />
    <Footer />
  </>
);

// After
return (
  <>
    <Header />
    <main>
      <ListingContent venues={venues} inlineAd={inlineAd} />
    </main>
    <Footer />
  </>
);
```

Apply to all page files: `src/app/[locale]/page.tsx`, `src/app/[locale]/services/page.tsx`, `src/app/[locale]/venues/[id]/page.tsx`.

**Testing:**
- Manual: Use screen reader landmark navigation (e.g., VoiceOver rotor)
- Automated: axe-core flags missing main landmark

---

### Issue 5: No skip-to-content link

**WCAG Criterion:** 2.4.1 — Bypass Blocks (Level A)
**Severity:** Serious
**Location:** `src/app/layout.tsx:48`

**Problem:**
There is no skip link allowing keyboard users to bypass the header navigation and jump to main content.

**Remediation:**
Add a visually hidden skip link as the first child of `<body>`:

```tsx
<body className="min-h-screen">
  <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-navy focus:text-white focus:rounded-lg focus:text-body-sm focus:font-bold"
  >
    {/* "Skip to content" in uz/ru depending on locale */}
    Skip to content
  </a>
  ...
</body>
```

Then add `id="main-content"` to the `<main>` element.

---

### Issue 6: InquiryForm tabs lack ARIA tab pattern

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Serious
**Location:** `src/components/venues/InquiryForm.tsx:386-405`
**Element:** Tab buttons

**Problem:**
The callback/booking tabs are plain `<button>` elements without `role="tablist"`, `role="tab"`, `aria-selected`, or `role="tabpanel"`. Screen readers cannot convey the tab structure.

**Remediation:**

```tsx
// Tab container
<div className="flex" role="tablist">
  <button
    role="tab"
    aria-selected={tab === "callback"}
    aria-controls="panel-callback"
    id="tab-callback"
    onClick={() => { setTab("callback"); ... }}
    ...
  >
    {copy.callbackTab}
  </button>
  <button
    role="tab"
    aria-selected={tab === "booking"}
    aria-controls="panel-booking"
    id="tab-booking"
    onClick={() => { setTab("booking"); ... }}
    ...
  >
    {copy.bookingTab}
  </button>
</div>

// Panel
<div role="tabpanel" id="panel-callback" aria-labelledby="tab-callback">
```

---

### Issue 7: Form inputs with placeholder-only labels

**WCAG Criterion:** 1.3.1 — Info and Relationships (Level A), 3.3.2 — Labels or Instructions (Level A)
**Severity:** Serious
**Locations:**
- `src/components/layout/ChatWidget.tsx:707-719` — lead form name/phone inputs
- `src/components/venues/VenueReviewForm.tsx:168-179` — review form name/phone inputs
- `src/components/venues/InquiryForm.tsx:464-467` — callback phone input

**Problem:**
Multiple form inputs use only `placeholder` text as their label. Placeholders disappear when users type, and screen readers may not announce them as labels.

**Remediation:**
Add visible `<label>` elements or `aria-label` attributes:

```tsx
// ChatWidget lead form — Before
<input type="text" placeholder={copy.leadNamePlaceholder} ... />

// After
<label className="sr-only" htmlFor="lead-name">{copy.leadNamePlaceholder}</label>
<input id="lead-name" type="text" placeholder={copy.leadNamePlaceholder} ... />
```

For the callback phone input in InquiryForm, add `aria-label`:
```tsx
<input type="tel" aria-label={locale === "uz" ? "Telefon raqam" : "Номер телефона"} ... />
```

---

### Issue 8: Footer text contrast fails AA ratio

**WCAG Criterion:** 1.4.3 — Contrast (Minimum) (Level AA)
**Severity:** Serious
**Location:** `src/components/layout/Footer.tsx`
**Elements:** Multiple text elements

**Problem:**
Footer uses extremely low-opacity text colors on dark background `#040E1A`:
- `text-white/20` (~1.5:1 ratio) — section headings at line 153
- `text-white/35` (~2.1:1 ratio) — link text at line 161, 177
- `text-white/15` (~1.3:1 ratio) — city text at line 212
- `text-white/30` (~1.9:1 ratio) — description at line 127

Required: 4.5:1 for normal text, 3:1 for large text.

**Remediation:**
Increase opacity to meet minimum contrast:

```tsx
// Before                        // After (minimum for 4.5:1 on #040E1A)
text-white/20  (headings)    →   text-white/60
text-white/35  (links)       →   text-white/70
text-white/15  (city)        →   text-white/60
text-white/30  (description) →   text-white/60
```

---

### Issue 9: FilterSidebar toggle buttons missing `aria-expanded`

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Serious
**Location:** `src/components/venues/FilterSidebar.tsx:35-45`

**Problem:**
Filter section toggle buttons expand/collapse content but don't communicate state to screen readers. Missing `aria-expanded` attribute.

**Remediation:**

```tsx
// Before
<button onClick={() => setIsOpen(!isOpen)} className="...">

// After
<button
  onClick={() => setIsOpen(!isOpen)}
  aria-expanded={isOpen}
  className="..."
>
```

---

### Issue 10: Heading hierarchy skipped in Footer

**WCAG Criterion:** 1.3.1 — Info and Relationships (Level A)
**Severity:** Serious
**Location:** `src/components/layout/Footer.tsx:153,171,187`
**Element:** `<h4>` elements

**Problem:**
Footer uses `<h4>` headings directly without preceding `<h2>` or `<h3>`. This breaks heading hierarchy. If the page has `<h1>` (via page title), jumping to `<h4>` skips two levels.

**Remediation:**
Change to `<h2>` or use `role="heading" aria-level="2"` if visual styling is the concern. Alternatively, since these are footer navigation groups, consider using just bold text with no heading semantics, or wrap in a `<nav aria-label="...">`.

---

### Issue 11: ChatWidget mobile fullscreen lacks Escape key close

**WCAG Criterion:** 2.1.1 — Keyboard (Level A)
**Severity:** Serious
**Location:** `src/components/layout/ChatWidget.tsx:810`
**Element:** Mobile fullscreen chat overlay

**Problem:**
The mobile chat view takes over the full screen (`fixed inset-0`) but has no Escape key handler. Keyboard users are trapped in the chat with no way to close it via keyboard. The close button is available but Escape is the expected pattern.

**Remediation:**

```tsx
// Add useEffect for Escape key
useEffect(() => {
  if (!open) return;
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
  };
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, [open]);
```

---

## Moderate Issues

### Issue 12: InquiryForm country dropdown not a proper listbox

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Moderate
**Location:** `src/components/venues/InquiryForm.tsx:451-489`

**Problem:**
The country code selector is a custom dropdown using plain `<button>` and `<div>` without `role="listbox"`, `role="option"`, `aria-expanded`, or arrow key navigation.

**Remediation:**
Add proper ARIA roles (`role="listbox"` on container, `role="option"` on items, `aria-selected`, `aria-expanded` on trigger), plus keyboard navigation (Arrow Up/Down, Enter, Escape).

---

### Issue 13: Filter toggle buttons missing `aria-pressed`

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Moderate
**Location:** `src/components/venues/FilterSidebar.tsx:59-69`

**Problem:**
Filter pill buttons act as toggles (active/inactive) but don't communicate pressed state via `aria-pressed`.

**Remediation:**

```tsx
<button
  key={opt}
  onClick={() => onToggle(opt)}
  aria-pressed={active}
  className={...}
>
```

---

### Issue 14: Star rating buttons have poor accessible names

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Moderate
**Location:** `src/components/venues/VenueReviewForm.tsx:190-204`

**Problem:**
Rating star buttons have `aria-label` set to just the number (e.g., `"3"`). This doesn't convey meaning — should be "Rate 3 out of 5 stars".

**Remediation:**

```tsx
// Before
aria-label={`${value}`}

// After
aria-label={locale === "uz" ? `${value} yulduz` : `${value} из 5 звёзд`}
```

---

### Issue 15: Image carousel lacks slide change announcements

**WCAG Criterion:** 4.1.3 — Status Messages (Level AA)
**Severity:** Moderate
**Location:** `src/components/venues/VenueCard.tsx:92-154`

**Problem:**
When the image carousel changes slides, there is no live region announcement. Screen reader users don't know the slide changed.

**Remediation:**
Add a visually hidden `aria-live="polite"` region that announces the current slide:

```tsx
<span className="sr-only" aria-live="polite" aria-atomic="true">
  {locale === "uz"
    ? `Rasm ${imgIndex + 1} / ${images.length}`
    : `Фото ${imgIndex + 1} из ${images.length}`}
</span>
```

---

### Issue 16: MiniCalendar lacks `role="grid"` and ARIA pattern

**WCAG Criterion:** 4.1.2 — Name, Role, Value (Level A)
**Severity:** Moderate
**Location:** `src/components/venues/InquiryForm.tsx:84-137`

**Problem:**
The calendar is rendered as a grid of buttons but doesn't follow the ARIA grid/date-picker pattern. Missing `role="grid"`, `role="gridcell"`, and arrow key navigation.

**Remediation:**
Add `role="grid"` to the days container, `role="row"` and `role="gridcell"` to cells, and implement arrow key navigation between days.

---

### Issue 17: PromoBanner hardcoded in Russian — no i18n

**WCAG Criterion:** 3.1.2 — Language of Parts (Level AA)
**Severity:** Moderate
**Location:** `src/components/venues/PromoBanner.tsx:37-59`

**Problem:**
The PromoBanner component has all text hardcoded in Russian with no locale support. When rendered on the Uzbek locale page, screen readers will mispronounce the text since the page `lang` is `"uz"`.

**Remediation:**
Add locale-aware `copy` object matching the pattern used in all other components, or wrap the Russian content in `<span lang="ru">`.

---

## Minor Issues

### Issue 18: Password toggle uses `tabIndex={-1}`

**WCAG Criterion:** 2.1.1 — Keyboard (Level A)
**Severity:** Minor
**Location:** `src/app/admin/login/LoginForm.tsx:109`

**Problem:**
The show/hide password button has `tabIndex={-1}`, making it unreachable via keyboard. Some users rely on keyboard to toggle password visibility.

**Remediation:**
Remove `tabIndex={-1}` and add an accessible label:

```tsx
<button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
  className="..."
>
```

---

### Issue 19: Backdrop close buttons lack descriptive labels

**WCAG Criterion:** 2.4.6 — Headings and Labels (Level AA)
**Severity:** Minor
**Locations:**
- `src/components/venues/InquiryForm.tsx:472` — country dropdown backdrop
- `src/components/layout/ListingContent.tsx` — mobile filter backdrop

**Problem:**
Invisible backdrop `<div>` elements used for "click outside to close" patterns are not announced. The InquiryForm country dropdown uses a `<div className="fixed inset-0 z-10" onClick={...} />` with no accessible name.

**Remediation:**
Either use a `<button>` with `aria-label="Close dropdown"` or handle this via a `useClickOutside` hook rather than a clickable overlay.

---

### Issue 20: Mobile sidebar backdrop is a plain `<div>` with click handler

**WCAG Criterion:** 2.1.1 — Keyboard (Level A)
**Severity:** Minor
**Location:** `src/app/admin/layout.tsx:131`

**Problem:**
Admin mobile sidebar backdrop uses `<div onClick>` without keyboard access. However, since Escape key works via the Header pattern, impact is low.

**Remediation:**
Convert to `<button>` with `aria-label`:

```tsx
<button
  className="absolute inset-0 bg-black/40 animate-fadeIn border-none"
  aria-label="Close sidebar"
  onClick={() => setSidebarOpen(false)}
/>
```

---

### Issue 21: Error messages in forms not announced via `role="alert"`

**WCAG Criterion:** 4.1.3 — Status Messages (Level AA)
**Severity:** Minor
**Locations:**
- `src/components/venues/InquiryForm.tsx:412` — submit error
- `src/components/venues/VenueReviewForm.tsx:159` — review error
- `src/components/layout/ChatWidget.tsx` — chat errors

**Problem:**
Error messages appear visually but lack `role="alert"` or `aria-live="assertive"`. The LoginForm correctly uses `role="alert"` but other forms don't.

**Remediation:**
Add `role="alert"` to all error message containers:

```tsx
<div role="alert" className="... text-danger ...">
  {submitError}
</div>
```

---

## Passed Criteria

The following WCAG criteria passed:

| Criterion | Name                        | Level |
| --------- | --------------------------- | ----- |
| 1.1.1     | Non-text Content            | A     |
| 1.3.4     | Orientation                 | AA    |
| 1.4.4     | Resize Text                 | AA    |
| 1.4.10    | Reflow                      | AA    |
| 1.4.12    | Text Spacing                | AA    |
| 1.4.13    | Content on Hover/Focus      | AA    |
| 2.1.2     | No Keyboard Trap (partial)  | A     |
| 2.2.1     | Timing Adjustable           | A     |
| 2.3.1     | Three Flashes               | A     |
| 2.4.2     | Page Titled                 | A     |
| 2.4.4     | Link Purpose                | A     |
| 2.5.1     | Pointer Gestures            | A     |
| 2.5.2     | Pointer Cancellation        | A     |
| 2.5.3     | Label in Name               | A     |
| 3.1.1     | Language of Page            | A     |
| 3.2.1     | On Focus                    | A     |
| 3.2.2     | On Input                    | A     |
| 3.2.3     | Consistent Navigation       | AA    |
| 3.2.4     | Consistent Identification   | AA    |
| 3.3.1     | Error Identification        | A     |
| 3.3.3     | Error Suggestion            | AA    |
| 4.1.1     | Parsing                     | A     |

**Notable good practices already in place:**
- Global `prefers-reduced-motion` support (`globals.css:68-75`)
- Global `:focus-visible` ring styling (`globals.css:22-29`)
- Touch-action optimization on all interactive elements (`globals.css:33-36`)
- Images use descriptive `alt` text throughout
- Icon-only buttons have `aria-label` attributes
- Decorative icons consistently use `aria-hidden="true"`
- Stars component uses `aria-label` for rating value
- `viewport` allows scaling up to 5x

---

## Recommendations

### Quick Wins (< 1 hour each)

1. Add `role="dialog"` + `aria-modal="true"` to WelcomePopup, mobile menu, and admin sidebar overlays
2. Add `<main>` wrapper to all public pages
3. Add `aria-expanded` to FilterSidebar toggle buttons
4. Add `role="alert"` to all error message containers
5. Add `aria-pressed` to filter pill toggle buttons
6. Fix star rating `aria-label` to be descriptive
7. Remove `tabIndex={-1}` from password toggle
8. Add skip-to-content link

### Medium Effort (1-4 hours each)

1. Fix footer text contrast (increase opacity values)
2. Add proper ARIA tab pattern to InquiryForm
3. Make GalleryCell keyboard-accessible (role, tabIndex, onKeyDown)
4. Add focus trapping to WelcomePopup and mobile menu
5. Add `aria-label` or `<label>` to all placeholder-only inputs
6. Add `aria-live` region for carousel slide changes
7. Localize PromoBanner component

### Significant Effort (> 4 hours)

1. Implement proper ARIA listbox pattern for country code dropdown
2. Implement ARIA grid pattern for MiniCalendar with arrow key navigation
3. Add comprehensive screen reader testing across all interactive flows

---

## Testing Resources

### Automated Testing

Add these tests to catch regressions:

```javascript
// jest-axe test example
import { axe, toHaveNoViolations } from "jest-axe";
import { render } from "@testing-library/react";

expect.extend(toHaveNoViolations);

test("Header has no accessibility violations", async () => {
  const { container } = render(<Header />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("InquiryForm has no accessibility violations", async () => {
  const { container } = render(<InquiryForm venue={mockVenue} liked={false} onToggleLike={() => {}} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("Footer has no accessibility violations", async () => {
  const { container } = render(<Footer />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing Checklist

- [ ] Navigate entire page using only keyboard
- [ ] Test with screen reader (VoiceOver/NVDA)
- [ ] Zoom to 200% and verify usability
- [ ] Test with high contrast mode
- [ ] Verify focus indicators are visible
- [ ] Test with prefers-reduced-motion
- [ ] Open WelcomePopup and verify focus is trapped
- [ ] Open mobile menu and verify focus is trapped
- [ ] Use InquiryForm tabs with keyboard
- [ ] Navigate gallery with keyboard only

### Recommended Tools

- axe DevTools browser extension
- WAVE Web Accessibility Evaluator
- Lighthouse accessibility audit
- WebAIM Contrast Checker (for footer colors)
- NVDA or VoiceOver for screen reader testing

---

_Generated by UI Design Accessibility Audit_
_WCAG Reference: https://www.w3.org/WAI/WCAG21/quickref/_
