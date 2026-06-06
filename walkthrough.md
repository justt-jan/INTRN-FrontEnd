# Walkthrough - Intrn Opening / Auth Screen

We have implemented the Opening / Auth screen and its associated navigation stubs for **Intrn**, a mobile-first internship discovery app for Egyptian students (ages 15–21).

---

## Changes Made

### 1. Opening / Auth Screen
- **Location**: [app/index.tsx](file:///c:/Users/janam/Desktop/INTRN/FrontEndINTRN/app/index.tsx)
- **Visual Design**:
  - Full-screen background color set to warm sand (`#F1E6AD`).
  - Centered **Suitcase Logo Block** featuring:
    - An inline SVG suitcase in dark brown (`#402821`) with leather straps (`#926E57`).
    - Overlay text `"INTRN"` in `Jost 700` centered inside.
    - Tagline `"Find Your In."` in `Jost 500` (~18px, `#402821`) below it.
  - Three stacked authentication buttons:
    - **Sign in with Google**: Inline SVG 'G' icon on the left (RTL start), label centered.
    - **Sign in with Apple**: Inline SVG Apple logo on the left (RTL start), label centered.
    - **Continue with email**: Centered label only.
    - All button styles: background `#F2F1EE`, borders 1px `#926E57`, border-radius 14px, height 52px. Label font `Jost 700`, 13px, color `#402821`.
  - Absolute bottom wave:
    - A smooth, organic curved SVG wave in `#F2F1EE` placed absolutely at the bottom, dynamically sizing to the device width.
  - Bottom section elements:
    - Caption text `"Don't have an account yet?"` in `Cairo 400`, 12px, color `#402821`.
    - Tappable link `"Register here"` in `Cairo 500`, 13px, underlined, color `#783719`.
- **Fonts**:
  - Implemented dynamic loading of Google Fonts `Jost` and `Cairo` via `@expo-google-fonts/*`.
  - Configured robust fallback fonts (`System`, `Avenir`, `Helvetica`, `sans-serif-condensed`) for local developer compatibility before packages are installed.
- **Accessibility**:
  - Set all main button touch targets to `52px` (meeting the minimum 44px requirement).
  - Configured `hitSlop` expansion for smaller links (e.g., "Register here", "Back" links) to ensure they are at least `44x44px`.
  - Leveraged `start`/`end` positions rather than `left`/`right` to support Egyptian Arabic localization and Right-to-Left formatting.
  - Integrated `AccessibilityInfo.isReduceMotionEnabled()` to conditionally disable entrance/active button motion indicators when preferred.

### 2. Scaffolded Routing Stubs
We configured high-fidelity placeholders for the rest of the flow:
- **Email Login screen** at [app/auth/login.tsx](file:///c:/Users/janam/Desktop/INTRN/FrontEndINTRN/app/auth/login.tsx):
  - Form stub with input fields for Email and Password.
  - A primary `"Sign In"` button and back-navigation header.
- **Registration screen** at [app/auth/register.tsx](file:///c:/Users/janam/Desktop/INTRN/FrontEndINTRN/app/auth/register.tsx):
  - Form stub for signup.
  - Triggering the `"Sign Up & Continue"` button simulates a successful register API call and routes the user to `/onboarding/q1` using `router.replace` (preventing back-navigation to signup).
- **First Onboarding screen** at [app/onboarding/q1.tsx](file:///c:/Users/janam/Desktop/INTRN/FrontEndINTRN/app/onboarding/q1.tsx):
  - Header showcasing a multi-step onboarding progress bar (`Step 1 of 6`).
  - Screen asking: `"What is your academic level?"` with choose-cards for `"University Student"` and `"High School Student"`.
  - Choices map directly to the backend's allowed enum values (`'university'` and `'high_school'`).

---

## Verification and Testing

1. **File Tree Check**: We verified that all routes exist in the correct folders under `app`.
2. **Coding Standards**:
   - Leveraged React Native `StyleSheet` for styling.
   - Clean, inline comments explaining layout decisions and flow direction.
   - No external image resources (only inline SVG vectors).
   - Solid background fills (no gradients or shadows, complying with flat aesthetic rules).
