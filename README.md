# 5 Star Nelva: production handoff

Dec 16, 2026 · Libardo

## Overview

5 Star Nelva (also called Reputation Management Nelva) asks patients to rate their visit, sends unhappy patients' feedback privately to the practice team, invites every patient to post on Google, and gives the practice a dashboard to track ratings and reply to Google reviews. This repo holds the design and a clickable prototype to build from.

- **Design canvas:** [5 Star Nelva: review page and practice dashboard](https://claude.ai/artifact/ATfCHXQTX6MfFXN3PacYAW). Press Play on any board to click through it.
- **Clickable prototype:** open `index.html` (on GitHub Pages once Pages is turned on for this repo). The pages are built from the files in `design/` by `prototype/build.py`.
- **Data in the mockup is made up:** Juniper Hill Oral Surgery, its North and South offices, two providers (Dr. Lena Ortiz, Dr. Marcus Hale) and every patient and review are fictional. "Today" is 12/16/2026.
- **UX rules:** follow the Nelva app standards used for Virtual Coach: 44 px targets, wide green scroll bars, whole rows clickable, lightboxes pinned to the top of the window, counts that act as filters (click again to clear).

## 1. Review requests

- [ ] A request can come from a **post-op email** (which day varies by practice) or **on demand from the Patient Chart**, when a provider or staff member is with the patient.
- [ ] Record the source of every request (email or Patient Chart). The dashboard shows both.
- [ ] Open question: how does an on-demand request reach the patient: a text with the link, an email, or a QR code scanned on the spot?
- [ ] Open question: add a "Request a review" button to the Patient Chart?

## 2. Patient review page

Lives on each practice's Nelva subdomain: `<practice>.hirenelva.com/review` (Liberty: `los.hirenelva.com/review`, replacing `review.libertyoralsurgery.com`). Phone and desktop layouts are in `design/`.

- [ ] Header: practice logo, practice name, office name; provider photo (or office photo) and name.
- [ ] Practices with several offices start with an office picker (prototype: `review-phone.html?offices=2`).
- [ ] "Hi <first name>, how was your experience?" with 5 star buttons and a label (Poor, Fair, Good, Very good, Excellent). Continue is disabled until a star is picked. Save the rating as soon as the patient continues.
- [ ] **4–5 stars:** show only "Share your review on Google" with the **Post a review on Google** button.
- [ ] **1–3 stars:** show "Tell our team what happened" first (message box + **Send to our team**), and "Or share your review on Google" below it. The Google option must always be visible: Google's rules forbid discouraging negative reviews or only sending happy patients to Google (review gating).
- [ ] **Send to our team** opens the thank-you page: "Thank you, <first name>. We appreciate your candid feedback. Someone from our team will get back to you as soon as possible." No Google button on this page.
- [ ] "Change my rating" link goes back to the stars.
- [ ] The Google button uses the office's write-review link (built from its Place ID), so it opens straight to the review box; on phones it opens in the Google Maps app.
- [ ] Note: Google opens with empty stars (its link can't carry the rating), and no API can post a review for the patient.

## 3. Practice dashboard (Nelva portal)

- [ ] **Sidebar:** Home, Admin (collapsible: Providers, Staff, Practice), Patients, divider, 5 Star Nelva, PostOp, PreEducation. Home is a placeholder for now.
- [ ] **Header:** breadcrumb, title, date range picker (Last 7 / 30 / 90 days, Last month, This year, Custom range with From/To + Apply), office picker (All offices + each office), View review page.
- [ ] **Everything recalculates** for the chosen date range and office. In the prototype only the Google rating card, the follow-up count and the feedback list follow the office, and the date range only changes the label.
- [ ] **Summary cards:** Google rating (per office), new Google reviews, patient rating in Nelva, Needs follow-up (click to filter the feedback list to New, click again to clear).
- [ ] **From review request to Google:** requests sent (split by email and Patient Chart), opened the review link, rated in Nelva, went to Google. "Went to Google" = pressed the button; Google doesn't say who finished a review.
- [ ] **Patient ratings:** count of each star rating.
- [ ] **New Google reviews by month,** marking when 5 Star Nelva started.
- [ ] **By provider** (designed for up to 10 providers): average rating dot on a 3.0–5.0 track with the practice average line; bar of requests sent / rated / went to Google; follow-up count that filters the feedback list to that provider (click again to clear; 0 can't be clicked).
- [ ] **Private feedback and low ratings:** every rating of 3 stars or less with the patient's note. Summary boxes filter by status (New, Contacted, Resolved). Sortable columns. The whole row opens a lightbox with contact details, the note, whether they went to Google, history, Mark as contacted / Mark as resolved, Open Patient Chart, and a team note.
- [ ] **New Google reviews:** tabs (Waiting for a reply, Replied, All) and Show more (3 at a time; no scroll box inside the card). Nelva drafts a reply to each review; nothing posts until a team member approves it.
- [ ] **Edit reply:** text box with character count (Google allows 4,096); privacy warning when the text names something that could confirm the reviewer is a patient or describe their care (surgery, appointment, swelling, prescription…); Post reply, Cancel, Use Nelva's draft again.
- [ ] Flag a Google review that may match a low rating in private feedback ("Call before you reply").

## 4. Google Business Profile API

- [ ] Each practice authorizes Nelva on its Google Business Profile. Reviews and replies only work for verified locations.
- [ ] The Reviews API lists reviews, gives the rating summary, and posts or deletes the owner's reply. It cannot create a review for a patient.
- [ ] Open question: does Vitals already have API access for each practice?

## Open questions

- Who gets the low-rating alert, and how (email, text, in-app)?
- Should the privacy warning on replies block posting until fixed, or only warn?
- How does an on-demand request from the Patient Chart reach the patient?

## Files

- `design/` — the canvas source files (`review-phone`, `review-desktop`, `dashboard`, `home`). They render only inside the canvas; use them for markup, copy and values.
- `prototype/build.py` + `prototype/runtime.js` — turn the design files into the root `*.html` prototype pages. After changing a design file, run `python3 prototype/build.py` and commit the result.
- `assets/nelva-logo-dark.png` — Nelva logo for dark backgrounds.
