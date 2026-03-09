# Lemmy UI — Frontend UI/UX Improvement Plan

> Scope: Pure frontend UI/UX improvements only. No backend or logic changes.
> Style target: Flat, Reddit-style — no animations, no flashy interactions. Clean, consistent, functional.

---



## 25. Theme System — Dark Mode & Manual Theme Toggle (`src/shared/components/app/theme.tsx`, `src/assets/css/themes/`)

### Root Cause of the Dark Mode Issue

The theme system in `theme.tsx` works as follows:

- If the user (logged in) has selected a theme in Settings, that explicit theme is used.
- If no theme is selected, or the user is logged out, the theme defaults to `"browser"`.
- In the `"browser"` mode, the app loads **two separate CSS files** at once using the CSS `media` attribute:
  - `litely.css` loads when `(prefers-color-scheme: light)`
  - `darkly.css` loads when `(prefers-color-scheme: no-preference), (prefers-color-scheme: dark)`

This means **the app is 100% dependent on the browser/OS `prefers-color-scheme` setting** when no explicit theme is chosen. There is no session-level or local-storage-based override.

The color personality issue compounds this: `_variables.litely.scss` defines `$primary: $reddit-orange` (a warm `#c5623e` orange), but `_variables.darkly.scss` defines `$primary: #ff4500` (a brighter orange) yet also sets `$success: $reddit-orange` and `$link-color: $success`. In dark mode, Bootstrap's component rendering with `data-bs-theme: dark` causes many components that use `$primary` or `$secondary` to fall back to Bootstrap's default gray-based dark overrides, which washes out the orange identity. The `data-bs-theme` HTML attribute is being set dynamically in `renderTheme()` based on `this.lightQuery.matches` — but **this attribute is what Bootstrap uses to recolor its entire component library**, and when it's `"dark"`, Bootstrap overrides many color-based utilities, making custom primary colors appear muted.

### 25.1 Add a Manual Light/Dark/System Theme Toggle Accessible Without Logging In
**Files:** `src/shared/components/app/navbar.tsx`, `src/shared/components/app/theme.tsx`

Currently, the only way to override the browser theme is to log in and change it in Settings. Logged-out users and users who just want a quick toggle are stuck with whatever their OS/browser reports. A light/dark/system toggle (three-state, using an icon button in the navbar) should be added to the navbar, storing the preference in `localStorage`. The `Theme` component already listens for a `"set-theme-override"` custom window event — a navbar toggle can dispatch this event without any backend changes.

### 25.2 The Default "Browser" Theme Should Not Follow OS Dark Mode Blindly — A Default Light Theme Should Be the Fallback
**Files:** `src/shared/components/app/theme.tsx`

When a user has no preference set and their OS is in dark mode, the app loads `darkly.css` automatically. For a site where the brand identity relies on specific colors (the orange primary), this is problematic because the dark theme (`darkly`) uses different variable values and Bootstrap's dark mode resets wash out those colors. The default fallback when no preference is stored should be a fixed light theme (`litely`), with a clearly visible toggle for users who want dark mode. This prevents brand color loss for first-time visitors.

### 25.3 The Orange Primary Color Is Lost in Dark Mode Due to Bootstrap's `data-bs-theme="dark"` Overriding Component Colors
**Files:** `src/assets/css/themes/_variables.darkly.scss`, `src/assets/css/themes/darkly.css`

In `_variables.darkly.scss`, `$primary` is set to `#ff4500` (bright orange), but `data-bs-theme="dark"` is applied to the `<html>` element. Bootstrap 5.3+'s dark mode color system reinterprets many color variables through its own color-mode layer, causing components like buttons, badges, and links that use `btn-primary`, `text-bg-primary`, etc. to render in muted grays instead of the intended orange. The fix is to either: (a) ensure the darkly theme's custom `$primary` overrides survive Bootstrap's dark mode color transformation by adding explicit CSS variable overrides in the compiled theme, or (b) avoid setting `data-bs-theme="dark"` when using a fully custom dark theme that manages all its own colors (since the custom SCSS already handles everything Bootstrap would otherwise auto-manage).

### 25.4 Settings Page Theme Selector Should Show a Live Preview When Hovering Over Options
**Files:** `src/shared/components/person/settings.tsx`

The theme selector in Settings is a plain `<select>` dropdown. When a user changes the theme, it applies immediately (the `set-theme-override` event fires on change). However, users cannot preview themes before committing — they must select and then navigate around to see the effect. The selector should fire the `set-theme-override` event on hover/focus of each option (not just on change) so users can see a live preview while browsing options, reverting on mouse-out if they don't select.

### 25.5 The Navbar Does Not Adapt Its Text/Icon Colors When Switching Between Light and Dark Themes
**Files:** `src/shared/components/app/navbar.tsx`, `src/assets/css/themes/_variables.darkly.scss`

In `_variables.darkly.scss`, `$navbar-light-color` and related variables are set to white-toned values, but the navbar component uses `navbar-light` class. In dark mode, the navbar brand, links, and toggler can appear with incorrect contrast because `navbar-light` is a Bootstrap class that assumes a light background. When the dark theme is active, the navbar should use `navbar-dark` class (or the dark theme variables should override `navbar-light-*` variables to match the dark background), which `_variables.darkly.scss` currently does partially — but the mismatch between class and actual background causes inconsistent icon/link coloring across themes.



## edit community option
when we click the edit community button (src/shared/components/community/community.tsx) it makesa very congested form appear in the same place, the alignemtn and eveyrthing is completely off, it looks terrible, and thhe save and cancel buttons all the way at the bottom need a lot of scroll . please put it in a modal instead for a smoother experience tather than rendering directly on that page.


## Remove some options
this should be a simple change of commenting out the ui display  and hardcoding/fixing the veriable on the frontend so that the api calls, types etc allll remain the same- the values of these fields is just not selected by the user but pre selected by us


In the community form we have visaibility option that can either be public or loccal only please remove that option from the frontend and manually in the frontend logic set it so that it ALWAYS selects local only this should be hidden from the user but it should work by keeping it local only in the internal state management

secondly remove the nsfw option from EVERYWHERE - nsfw is always false, for communities, posts, users, ....everything. 
[text](src/shared/components/community/community-form.tsx)
[text](src/shared/components/person/profile.tsx)
[text](src/shared/components/post/create-post.tsx)
[text](src/shared/components/home/admin-settings.tsx)