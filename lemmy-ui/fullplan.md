# Lemmy UI — Frontend UI/UX Improvement Plan

> Scope: Pure frontend UI/UX improvements only. No backend or logic changes.
> Style target: Flat, Reddit-style — no animations, no flashy interactions. Clean, consistent, functional.

---

## 1. Global / Cross-Cutting Issues

### 1.1 Empty States Are Missing Almost Everywhere
**Files:** `src/shared/components/person/registration-applications.tsx`, `src/shared/components/person/reports.tsx`, `src/shared/components/person/inbox.tsx`, `src/shared/components/community/communities.tsx`, `src/shared/components/search.tsx`

When a filtered list returns zero results (e.g., no unread applications, no reports, no inbox messages, no search results, no communities), the page simply renders nothing — no message, no visual cue. Every list/table view needs a clear empty state: a short message like "No results found" or "Your inbox is empty", centered, with subdued styling. This is one of the most impactful UX gaps across the entire app.

### 1.2 Inconsistent Button Variants for Same-Level Actions
**Files:** `src/shared/components/common/registration-application.tsx`, `src/shared/components/person/reports.tsx`, `src/shared/components/common/content-actions/content-action-dropdown.tsx`

Approve and Deny buttons both use `btn-secondary`. Approve should use `btn-success` and Deny should use `btn-danger` to make intent immediately clear at a glance. The same principle applies to all destructive/positive action pairs across the app (resolve/report, ban/unban, etc.) — they should be visually differentiated by color.

### 1.3 Paginator Has No Page Number / Position Indicator
**Files:** `src/shared/components/common/paginator.tsx`, `src/shared/components/common/paginator-cursor.tsx`

The paginator shows only "prev" and "next" buttons with no indication of current page or total items. At minimum, show the current page number between the two buttons (e.g., "Page 3"). The cursor-based paginator (`paginator-cursor.tsx`) also shows nothing — it only has a "next" button with no context. These give users no sense of where they are in a long list.

### 1.4 Form Label/Input Alignment Is Inconsistent
**Files:** `src/shared/components/home/signup.tsx`, `src/shared/components/home/setup.tsx`, `src/shared/components/home/community/community-form.tsx`, `src/shared/components/common/registration-application.tsx`

Some forms use the `col-sm-2` / `col-sm-10` label/input grid pattern; others use full-width stacked labels. The registration application's deny reason area uses the grid layout inline with a non-grid context, creating visual misalignment. All forms on the same page or in the same context should use one consistent layout approach.

### 1.5 Loading Spinners Not Consistently Placed
**Files:** `src/shared/components/person/registration-applications.tsx`, `src/shared/components/community/communities.tsx`, `src/shared/components/search.tsx`

Some pages center their loading spinner (`text-center`), others place it inline with no containment. All full-page loading states should be consistently centered with adequate vertical spacing so it doesn't appear at the very top of the content area.

---

## 2. Navbar (`src/shared/components/app/navbar.tsx`)

### 2.1 No Visual Active State on Nav Links
The navbar has a TODO comment (`// TODO class active corresponding to current pages`) acknowledging that nav links don't get an active style when you're on that page. The "Communities", "Create Post", etc. links look the same whether or not you're currently on those pages. Active links should have a distinct style ( bolder , primary theme color, and underlined) so users know where they are.

### 2.2 Mobile Badge Counts Are Only in Icon Area, Not in Collapsed Menu
On mobile, the unread counts (inbox, reports, applications) appear only as small badges on the icon strip above the hamburger menu. When the hamburger menu is expanded, the same links appear inside without the counts. The counts should also appear inline next to the corresponding item label inside the collapsed menu so users know which section has new activity.

### 2.3 Navbar Brand Has No Separator Between Icon and Site Name
When a site icon is shown next to the site name in the navbar brand, there is no spacing defined between them — they run together visually. A small gap (e.g., `me-1` or `gap`) should separate the icon from the site name.

---

## 3. Home / Feed (`src/shared/components/home/home.tsx`)

### 3.1 Mobile Sidebar/Subscribe Toggles Are Icon-Only with No Label Clarity
On mobile, the "Subscribed" and "Sidebar" toggle buttons use `+`/`-` icons. Users who have not used the site before may not understand what these buttons do. The label text should always be visible alongside the icon on these toggle buttons — not just the icon.

### 3.2 Filter Controls Row Has No Visual Grouping
The row containing data type selector, listing type selector, sort selector, and post-hidden selector sits directly above the post list with no visual separation or grouping. These controls should be visually grouped (e.g., with a light background container or a subtle bottom border) to distinguish them from the content below.

### 3.3 RSS Link Is Visually Buried
The RSS feed link is rendered in plain text inline with the filter controls row. It is small and easily missed. It should be separated visually — perhaps placed at the far right with a recognizable RSS icon — so it's discoverable but not distracting.

---

## 4. Post Listing (`src/shared/components/post/post-listing.tsx`)

### 4.1 Post Action Buttons Have No Consistent Spacing
The action buttons below each post (Comments, Share, Link, Fedilink, View Source, and the "more" dropdown) vary in their visual weight — some use icons, some use text, some use both. The spacing between these buttons is inconsistent. They should all use a uniform `gap` or `me-1`/`me-2` spacing and present consistently (icon + label or just label, not mixed).

### 4.2 NSFW Badge Is Not Visually Prominent Enough
The NSFW label is rendered as a plain `badge` alongside other status badges (Locked, Featured, etc.) in the same style. NSFW should be visually distinct — using a red-bordered badge — so it stands out as a content warning.

### 4.3 "Removed" and "Deleted" Posts Lack Visual Dimming
Posts marked as Removed or Deleted show a badge label but the post itself looks visually identical to live posts. The entire post row (or card) should be visually dimmed (reduced opacity + a subtle strikethrough on the title) to make it immediately clear this content is no longer active, especially in mod views.

### 4.4 Creator / Community Info Line Has Too Many Elements Without Separation
The meta line below the post title (creator, community, language badge, time, badges like Bot/Mod/Admin) runs together without clear visual separators. Adding a subtle dot separator (`·`) between major groups (creator, community, timestamp) would greatly improve scannability — matching what Reddit and similar sites do.

### 4.5 Comment Count Button Doesn't Show Clearly When There Are New/Unread Comments
The comment button shows a count, but unread comments are indicated only by a different number — there is no visual distinction (e.g., bold text or a small indicator dot) between "X total comments" and "X comments, Y unread". Unread comment counts should be highlighted differently (e.g., bold or colored) to draw attention.

---

## 5. Post Form / Create Post (`src/shared/components/post/post-form.tsx`)

### 5.1 "Related Posts" and "Cross-Posts" Sections Appear Without Headers
When related posts or cross-posts are found, they render as a list with no visible section heading or visual container. They appear to "float" in the form layout. These sections need a clear label/heading above them (e.g., "Related Posts" or "Cross-posted to").

### 5.2 Archive Links Are Inline Text Without Clear Visual Treatment
The archive.org / ghostarchive / archive.today links shown for valid URLs appear as small inline links with no grouping. They should be wrapped in a small distinct container with a label like "Archive:" so users understand what they are.

### 5.3 Image/Video Upload and URL Input Are Not Clearly Mutually Exclusive
The form has both a URL input and an image upload input, but nothing in the UI makes it obvious that these are alternatives (use one or the other). A note or visual separator like "OR" between the two fields would prevent user confusion.

### 5.4 Title Field Has No Character Counter
The title field accepts 1–200 characters but shows no live character count. A simple counter (e.g., "143/200") below the title textarea would help users know when they're approaching the limit — especially since the field auto-expands and users can easily write too much.

---

## 6. Comment Node / Thread (`src/shared/components/comment/comment-node.tsx`)

### 6.1 Collapse Button Is a Small Square That's Hard to Target
The expand/collapse button (`+`/`-`) on comment threads is a small square button on the left side. It's a very small tap/click target, especially on mobile. It should be larger or the entire left-border gutter should be clickable to collapse/expand the thread.

### 6.2 Comment Action Buttons Are Invisible Until Hover (But There's No Hover State)
The reply, vote, and other action buttons on comments are always visible, but they are styled as faint `text-muted` `btn-link` elements that are easy to overlook. There's no `:hover` background highlight on the comment row itself to draw attention to available actions. A very subtle background highlight on comment hover (like Reddit's light gray) would make the actions feel more discoverable.

### 6.3 "More Replies" Button Is Styled Identically to Other Action Buttons
The "load more replies" button (showing child count and a down arrow) uses the same visual style as the inline action buttons (reply, vote, etc.), making it hard to distinguish at a glance. It should be styled differently — as a full-width or indented link with a distinct appearance — to signal it loads more content rather than performing an action.

### 6.4 Edited Comments Show No Prominent "Edited" Indicator
Edited comments show a timestamp but no prominent visual indicator that the comment was changed. The word "edited" with the timestamp should be more visible — a distinct `text-muted small` inline label — rather than blending into the regular time display.

---

## 7. Comment Form (`src/shared/components/comment/comment-form.tsx`)

### 7.1 Login Prompt Is Shown Where the Editor Would Be, With No Visual Container
When a user is not logged in, a login alert appears in place of the comment editor. This alert has no visual container or boundary that matches where the editor would appear — it just floats in the thread. It should be contained in a box that makes clear it occupies the space where the reply editor would be.

---

## 8. Markdown Textarea / Editor (`src/shared/components/common/markdown-textarea.tsx`)

### 8.1 Toolbar Buttons Have No Tooltips or Labels
The markdown toolbar has buttons for Bold, Italic, Link, Header, Quote, Code, etc. — but these are icon-only buttons with no tooltip labels. Users unfamiliar with the toolbar icons (especially less-common ones like Spoiler or Subscript) have no way to discover what they do. Every toolbar button should have a `data-tippy-content` tooltip label.

### 8.2 Preview/Edit Toggle Is Not Visually Distinct from Submit/Cancel
The "Preview" toggle button sits in the same area as "Submit" and "Cancel" at the bottom of the editor. There is no clear visual grouping that separates preview/edit controls from form submission controls. The preview toggle should be positioned or styled differently (e.g., closer to or inside the toolbar) to distinguish it from the form action buttons and it should aslso have an icon.

### 8.3 Character Limit Indicator Is Missing from Textarea
The textarea enforces `maxLength` but shows no indicator. When users are writing long posts or comments, they have no feedback until they hit the limit abruptly. A character count display should appear below the textarea — especially useful for communities with strict post length rules.

---

## 9. Community Page & Sidebar (`src/shared/components/community/community.tsx`, `src/shared/components/community/sidebar.tsx`)

### 9.1 Community Rules Section Has No Visual Separation from Stats
In the sidebar, community rules are displayed directly below the stats badges with only a heading separating them. Rules often contain important formatting (numbered lists, bold text) and should be in a visually distinct box or card section — separated from the stats above with a border or divider.

### 9.2 Subscribe/Unsubscribe Button Has No Visual State Distinction Beyond Text
The subscribe button shows "Subscribe", "Joined" (with checkmark), or "Pending" based on state. However, the button itself always uses `btn-secondary` style. A subscribed state should use a clearly different style (e.g., `btn-outline-success` with checkmark) vs. unsubscribed (`btn-primary`), so users can confirm their subscription status at a glance.

### 9.3 Community Header Banner and Icon Overlap Inconsistently
The community banner image and icon overlap is handled inline. On communities with no banner, the icon floats without a containing element, leaving an unbalanced header area. There should be a consistent header layout for both cases (banner present and no banner) so community pages have a uniform look.

### 9.4 Moderators List Shows Usernames Without Any Role Context
The Moderators section in the sidebar lists usernames but doesn't indicate which moderator is the community owner/creator vs. a regular mod. If creator information is available on the frontend, the original creator should be marked (e.g., with a small "Owner" label).

---

## 10. Profile Page (`src/shared/components/person/profile.tsx`, `src/shared/components/person/person-details.tsx`)

### 10.1 Profile Tab View Has No Empty State for Saved/Comments/Posts
When viewing a user's profile and they have no posts, no comments, or no saved items, the tab just shows nothing below the controls. Each tab should have a contextual empty state message (e.g., "This user hasn't posted anything yet.").

### 10.2 Cake Day Is Shown But Easily Missed in Small Text
The account creation date (cake day) is displayed but not given any visual prominence. Since this is a social platform detail that users find meaningful, it should be slightly more prominent in the profile metadata row — perhaps with a small icon — without being over-styled.

### 10.3 Profile Meta Info Is Dense and Unstructured
The user profile header shows bio, badges (Admin, Mod, Bot), stats (post count, comment count), and other details all in a dense block without clear visual hierarchy. This information should be laid out in a clear, readable structure: avatar + name prominently, then a lighter meta row with stats and badges, then bio below.

---

## 12. Settings Page (`src/shared/components/person/settings.tsx`)

### 12.1 Block Filters (Users, Communities, Instances) Have No Confirmation on Remove
When a user removes a blocked entity from their block list, it happens immediately with no confirmation. While this is a reversible action, it's unexpected — a simplea brief visual confirmation would improve confidence. To create the confirmation modal please follow the existing patterns used throughout the app.

### 12.2 Avatar/Banner Upload Has No Clear "Current Image" State
The image upload form shows either a file input or the current image with a remove button. When an image is present, it's clear. But when transitioning between states (uploading, clearing) there's no visual feedback state. A subtle "Uploading..." label or progress indicator should appear during upload.

### 12.3 Delete Account Confirmation Is Just a Text Input With No Warning Styling
The delete account section doesn't visually communicate the destructive nature of the action before the user engages. The section should have a red/danger-styled container or alert box to make the danger obvious before interaction.

---

## 13. Inbox (`src/shared/components/person/inbox.tsx`)

### 13.1 Message Type Tabs (All, Replies, Mentions, Messages) Have No Count Badges
The inbox tabs for different message types show no count of unread items per tab. Users have to click into each tab to discover if they have mentions or messages waiting. Each tab label should include a count badge for unread items when available.

### 13.2 "Mark All as Read" Button Is Placed Below the Filter Controls Without Clear Separation
The "Mark All as Read" button sits inline with other filter controls, making it easy to accidentally overlook or mistake for a filter. It should be aligned to the right side of the controls row, visually separated, as a secondary action.

### 13.3 Individual Inbox Items Have No Visual Read/Unread Distinction
Unread inbox items look identical to read items — there's no bold text, border, or background difference to indicate new messages. Unread items should be visually distinguished (e.g., a left border or slightly different background) to help users scan for what's new.

inbox page does not have an empty state when thereis nothing in the inbox it still shows prev and next buttons that can be clicked indefinitely, 
same issue on community page: when posts are selected, it shows a next button even though in my case there were only 2 posts, then clickiing on next just showed ("no postS") and the next button became disabled. So there was no way to go back, this issue is not present in the comments section of a community, the comments next button is disabled if there are only a few comments.
---

## 14. Registration Applications (`src/shared/components/person/registration-applications.tsx`, `src/shared/components/common/registration-application.tsx`)

### 14.1 No Empty State for "No Pending Applications"
When switching to the "Unread" filter and there are no pending applications, the page renders nothing below the filter buttons — no message, no visual. An empty state like "No pending applications" should appear clearly.

### 14.2 Application Cards Have No Clear Visual Boundary
Each registration application is separated only by an `<hr>` horizontal rule. On pages with multiple applications, the layout feels like a continuous document rather than distinct cards. Each application should be enclosed in a visually distinct card or panel.

### 14.3 Deny Reason Text Area Appears Without a Clear Visual Transition
When the "Deny" button is clicked, a full markdown textarea expands below the buttons with no visual transition or indication of what just happened. A short label above the expanding area (e.g., "Enter reason for denial:") should be visible immediately when the area expands.

### 14.4 Applicant Info Is Label:Value Plain Text With No Visual Hierarchy
The applicant name, submission date, answer, and email are displayed as plain `div` elements with colon-separated label: value text. These should be formatted with the label in `text-muted small` above or inline-left of the value for a cleaner, more scannable layout.

---

## 15. Reports Page (`src/shared/components/person/reports.tsx`)

### 15.1 No Empty State for Each Report Type Tab
Each tab (All, Comment Reports, Post Reports, Private Message Reports) shows nothing when there are no reports of that type. An empty state per tab is needed.

### 15.2 Report Items Have No Visual Status Indicator (Resolved vs. Unresolved)
Resolved and unresolved reports look visually identical in the list. Resolved reports should be visually distinct — dimmed, with a green checkmark or "Resolved" badge — so admins/mods can quickly scan for unresolved items.

---

## 16. Admin Settings (`src/shared/components/home/admin-settings.tsx`)

### 16.1 Banned Users Section Has No Empty State
When no users are banned, the tab for banned users shows no content. An "No users are currently banned" empty state message should appear.

### 16.2 Tabs on Admin Settings Don't Indicate Which Has Unsaved Changes
If an admin edits the site form, then switches to another tab, there's no visual indicator that the first tab has unsaved changes. A dot indicator or asterisk on the tab label would alert the admin to return and save.

---

## 17. Communities List (`src/shared/components/community/communities.tsx`)

### 17.1 Table Columns for Stats (Subscribers, Posts, etc.) Have No Sorting UI
The communities table shows columns for subscribers, monthly users, posts, and comments — but these columns are not sortable from the table itself. The column headers should be clickable (styled as links) and reflect the current sort state with a direction arrow.

### 17.2 Subscribe Button State in Table Is Ambiguous
In the communities table, the subscribe button for already-joined communities shows "Joined" but uses the same neutral button style. It should match the subscribe button state on the community sidebar — visually distinct for subscribed vs. unsubscribed.

### 17.3 Search Field Has No Clear Button to Reset
The community search field has no way to clear the search input other than manually deleting text. A small clear ("×") button inside the input field would improve usability.

---

## 18. Search Page (`src/shared/components/search.tsx`)

### 18.1 Search Results Sections Have No Visual Separation Between Result Types
When searching with "All" type, results for communities, users, posts, and comments are rendered sequentially. There's no section heading or divider between result types — they all blend into one continuous list. Each result type section should have a bold heading (e.g., "Communities", "Posts") with a count.

### 18.2 Active Filters Are Not Displayed to the User
When filters (community, creator, listing type, sort) are applied to a search, there's no summary of which filters are active. A compact "active filters" display (similar to tag chips) would help users remember what filters they've set and let them remove individual ones.

### 18.3 "No Results" State Is Too Minimal
When a search returns no results, only a generic message appears with no suggestions (e.g., "Try different keywords" or "Check your filters"). The no-results state should include brief helpful text.

---

## 19. Modlog (`src/shared/components/modlog.tsx`)

### 19.1 Modlog Warning Alert Takes Up Too Much Space
The site-wide warning alert at the top of the modlog is styled as a full-width Bootstrap alert. On larger screens it dominates the top of the page before any content is visible. This alert should be smaller or collapsible after first view.

### 19.2 Filter Controls Are Left-Aligned With No Clear Grouping Label
The action type, user, and moderator filters sit together without a "Filter:" label or grouping indicator. A small "Filter:" label to the left of the controls would clarify that these elements work together to filter the log.

### 19.3 Modlog Table Action Column Is Too Verbose
The "Action" column in the modlog table renders full descriptive sentences, which are long and hard to scan. Key information (action type, target) should be structured with the action type bolded and secondary details (reason, expiry) de-emphasized below it in smaller text.

---

## 20. Login & Signup Forms (`src/shared/components/home/login.tsx`, `src/shared/components/home/signup.tsx`)

### 20.1 Login Form Has No Link to Sign Up (And Vice Versa)
The login page does not include a link to sign up. The signup page does not link back to login. Users who land on the wrong form have to navigate manually. A simple "Don't have an account? Sign up" / "Already have an account? Log in" link below each form would dramatically reduce friction.

### 20.2 Captcha Section Has No Label or Context
On signup, when a captcha is shown, it appears as a bare image with an audio button and an input field. There's no label above it identifying it as a captcha challenge or explaining what the user needs to do. A "Type the text shown in the image" label above the captcha image is needed.

### 20.3 Password Strength Indicator Has No Textual Description
The password input includes a strength indicator (likely via progress bar or color), but there's no text describing the current strength level (Weak / Fair / Strong). A text label alongside the indicator would make it accessible and more actionable.

### 20.4 Signup Page: Application Answer Textarea Has No Character Guidance
When signup requires an application answer, the textarea shows no character minimum, maximum, or guidance on what the admin is looking for. If a minimum or maximum length is enforced, it should be shown. At minimum, placeholder text should provide guidance (e.g., "Tell us why you want to join this community...").

---

## 21. Badges Component (`src/shared/components/common/badges.tsx`)

### 21.1 Modlog Badge Is Styled Differently from All Other Badges
The modlog link uses `text-bg-primary` (blue) while all other stat badges use `text-bg-secondary` (gray). This makes the modlog badge look like a primary action button rather than an informational stat. It should use a consistent style with the other badges and rely on the link interaction to distinguish it.

---

## 22. Sort Select (`src/shared/components/common/sort-select.tsx`)

### 22.1 Separator Option in Sort Dropdown Is a Text String That Looks Like a Bug
The separator between sort groups is rendered as a disabled option with value `─────` (a string of dashes). This is a text-based visual hack — it looks like a disabled option rather than a true separator. Using an `<optgroup>` to group sort options (e.g., "Hot & Active", "Top") would provide proper semantic grouping and a clean visual separator.

---

## 23. Vote Buttons (`src/shared/components/common/vote-buttons.tsx`)

### 23.1 Logged-Out Users See Vote Buttons That Are Simply Disabled With No Explanation
When a user is not logged in, the vote buttons are rendered as disabled elements. There's no tooltip or hint explaining why they're disabled or prompting the user to log in. A `data-tippy-content="Log in to vote"` tooltip on disabled vote buttons would make the interaction much more informative.

### 23.2 Vote Score Has No Visual Separation From the Vote Buttons
In the vertical vote bar (`VoteButtons`), the score number sits between the upvote and downvote buttons with minimal spacing. The score needs slightly more visual separation (padding or a distinct style) to clearly read as a number between the two interactive buttons.

---

## 24. Footer (`src/shared/components/app/footer.tsx`)

### 24.1 Footer Links Are Not Visually Grouped or Separated From Main Content
The footer renders as a navbar-style bar with links. There is no clear visual boundary between the main page content and the footer — no top border, no background change, no padding. A subtle top border or increased top margin would anchor it as a distinct footer area.

### 24.2 Version Numbers Are Prominently Displayed but Low Value for Regular Users
The UI and backend version numbers are displayed in the footer visibly for all users. Most regular users don't need this information — it clutters the footer. Version numbers should be shown only to admins, or placed inside a tooltip on a small icon, to reduce visual noise for regular users.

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

---

*End of plan — 25 sections, covering all major pages and components.*
