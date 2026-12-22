# Ufanisi Beauty College: pitch demo design

Status: approved and built

## Why
Show Ufanisi Beauty College (Zimmerman, Nairobi) what its own website could be, so
it says yes to having one built. The college has not commissioned or approved this.
What the site would do for them: let people who hear about the college check it out
and enquire on WhatsApp without digging through Facebook.

## Goals
- Works well on a phone, on mobile data, when shown to the college in person or by link.
- Demonstrates the enquiry flow from start to finish.
- Can become the real site by filling in details and switching demo mode off.

## Must never happen
- Someone mistakes it for the official site.
- A real enquiry or application is submitted through it.
- Invented fees, dates, accreditation, testimonials, student numbers or student work.

## Approaches
1. **One scrolling page, no framework (proposed).** Fast, free to host, nothing to
   maintain. Less room if content grows a lot.
2. **Six separate pages.** Room to grow, but there is too little confirmed content, so
   most pages would look empty in a pitch.
3. **Website builder or CMS.** The college could edit it themselves, but it adds
   accounts and usually a monthly cost before they have agreed to anything.

## The page
A banner stays visible at the top: "Proposal, not the official site of Ufanisi Beauty
College". The browser tab title also starts with "Proposal".

| Section | Content |
|---|---|
| Home | Teaches cosmetology only, so students get full attention; location; enquire button |
| Course | Cosmetology; content, length, entry requirements, examining body to be confirmed |
| Fees and intakes | To be confirmed, listing what the price should cover: kit, uniform, products, exams |
| Gallery | Labelled placeholders for student work; no stock photos |
| Apply | Name, phone, preferred intake, questions |
| Visit | Mirema Junction Mall, 2nd floor, Wing B, Zimmerman; map link; both phone numbers |

A menu jumps to each section. A WhatsApp button stays on screen.

## Demo behaviour
- The WhatsApp button and Apply form show a preview of the message the college would
  receive, with a note that nothing was sent. No WhatsApp link opens.
- Phone numbers are shown as text and do not dial.
- The form checks that name and phone are filled in. Nothing is stored or transmitted.
- Search engines are told not to list the page.

## Look
Warm and bold, led by large type so it works without photos. No imitation of the
college's logo; its name is set in plain type. Colours are defined in one place.

## Build
- Plain HTML, CSS and JavaScript, no build step. Works from any static host.
- One file holds all college details and the demo switch. Off means the banner goes,
  WhatsApp and calling become live, and search engines may list the page.
- Automated tests cover the message text, form checks and both demo states.
- Checked in a real browser at phone and desktop sizes.

## Facts used
Address, phone numbers and "cosmetology only" come from the college's Facebook page,
of unknown date. Confirm all of them with the college before any real launch.

## Not included
Online payments, student logins, staff dashboard, domain, and publishing the demo.
