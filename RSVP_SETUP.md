# Drei's 7th Birthday — Free RSVP setup

**Public birthday site:** https://drei7party.github.io/  
**Date:** Friday, January 8, 2027  
**Place:** Leo & Loona Kids Park, Level 1, Yas Mall, Abu Dhabi  
**Party time:** TBA

## Recommended: Google Forms + Google Sheets

1. At https://forms.google.com/ create a new form: **Drei's 7th Birthday RSVP**.
2. Add the following questions:
   - Will your family attend? **Yes / No / Maybe** (required, multiple choice)
   - Parent/guardian name (required)
   - Children's first names, separated by commas (required if attending)
   - Number of children attending (required, number validation ≥ 0)
   - Number of accompanying adults (required, number validation ≥ 0)
   - Mobile number (required)
   - Food allergies or dietary notes (optional)
   - Can we email you a party reminder? **Yes / No** (required)
3. In Form **Settings → Responses**, set **Collect email addresses → Responder input** so respondents can type their own email without requiring Google sign-in.
4. Set **Send responders a copy of their response → Always** for automatic *response receipts*. These are not custom birthday confirmations.
5. Publish your form and copy the public **Responder link** (not the edit URL). Do not make Form response summaries public.
6. Open **Responses → Link to Sheets** and create a *private* response spreadsheet. Filter Yes / Maybe / No and sum child and adult counts.
7. Provide the responder link to the website editor. In this repo's `index.html`, find `const DREI_RSVP_FORM_URL = "";` and replace the empty quotes with the published responder link. Commit to main. The RSVP button becomes active automatically.

## Confirmation and reminders
- Google Forms can email the responder a copy of their answers when configured as above.
- **Automated personalized confirmation emails and advance reminders are NOT configured by default.** Use a Google Apps Script connected to the response Sheet (or manually email consenting parents). Once the party's actual start time is confirmed, a reminder around January 6, 2027 is reasonable.
- Keep children's names, phone numbers and family email addresses *only* in the private Google Form/Sheet, not in your public GitHub repository.
- Send guests the single website link: https://drei7party.github.io/

## What the organizer needs to provide
The only remaining piece needed to switch on RSVP is the Google Form's published **Responder link**. Send it in ChatGPT, and the site can be updated directly.
