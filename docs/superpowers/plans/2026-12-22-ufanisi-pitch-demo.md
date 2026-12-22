# Ufanisi Pitch Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** A one-page, clearly marked proposal site for Ufanisi Beauty College.

**Architecture:** Static files in `site/`. `details.js` holds facts and the demo switch,
`enquiry.js` holds pure logic, `main.js` wires both to the page. Classic scripts, not ES
modules, so the page also opens straight from disk.

**Tech Stack:** HTML, CSS, JavaScript; `node --test`; Playwright for browser tests.

**Spec:** `docs/superpowers/specs/2026-12-22-ufanisi-pitch-demo-design.md`

## Global Constraints
- Banner text: "Proposal, not the official site of Ufanisi Beauty College".
- Demo mode never opens a WhatsApp link, dials, stores or transmits anything.
- Unknown facts are `null` in `details.js` and display "To be confirmed".
- No third-party requests; fonts are self-hosted.

## Review Focus
- A script fails to load: banner, title and noindex are still there, and the form can't submit.
- Phone typed as `+254 7..`, `07..` or with dashes is accepted; letters are not.
- Name or question containing HTML, `&`, emoji or line breaks appears literally.
- Whitespace-only name is rejected.
- Demo switched off but noindex left in the HTML: a test fails and says so. Search
  engines may read noindex before running scripts, so removing it with JS is unreliable.

### Task 1: Enquiry logic
**Files:** `site/details.js`, `site/enquiry.js`, `tests/enquiry.test.js`
**Produces:** `UFANISI_DETAILS`; `Enquiry.checkForm({name, phone}) -> {name?, phone?}`,
`Enquiry.applyMessage({name, phone, intake, questions}) -> string`,
`Enquiry.generalMessage() -> string`, `Enquiry.international(phone) -> "2547..."`,
`Enquiry.whatsappLink(phone, message) -> string`
- [x] Failing tests, implementation, passing tests, commit

### Task 2: The page
**Files:** `site/index.html`, `site/styles.css`, `site/main.js`, `site/braids.svg`,
`tools/make-braids.js`, `site/fonts/`, `tests/page.test.js`
- [x] Failing browser tests for demo state, live state, form errors, literal text,
  failed scripts, no sideways scroll at 320/390/1280px
- [x] Implementation, passing tests, visual check, README, commit
