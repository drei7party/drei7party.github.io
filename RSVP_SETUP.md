# Drei's 7th Birthday — Connect private Google Sheet RSVPs

**Birthday website:** https://drei7party.github.io/  
**Drei's birthday:** Friday, January 8, 2027  
**Party:** Saturday, January 9, 2027, **10:00 AM–12:30 PM (room celebration begins 10:30 AM) (confirmed)**  
**Venue:** Leo & Loona Kids Park, Level 1, Yas Mall, Abu Dhabi

This website now has a family RSVP form and an aggregate **children coming / children maybe** display. It deliberately DOES NOT accept submissions until you authorize a private Google Apps Script web app. The Google Apps Script source works with a standalone project created directly at script.google.com or a project opened from the Sheet.

## Easiest setup if mobile Google Sheets → Extensions → Apps Script fails

The editor may show **"Sorry, the file cannot be opened at the moment"** on mobile browsers. You can bypass the Sheet's Extensions menu entirely:

1. In **Chrome → Desktop site**, visit **https://script.google.com/home** (same Google account that owns/edits the spreadsheet).
2. Choose **New project**. Name it **Drei RSVP**.
3. Replace the default `Code.gs` with the full code in **[google-apps-script/Code.gs](google-apps-script/Code.gs)**.
4. Click **Save**, select **setupRsvpSheet**, then **Run** and authorize.
5. Deploy as a **Web app**, Execute as **Me**, Who has access **Anyone**; send the final `/exec` link here.

The code is already configured to use your existing RSVP spreadsheet, even though this new script is a standalone project. **Keep the spreadsheet's sharing restricted.**

---

## One-time setup using your EXISTING Google spreadsheet (no new sheet required)

1. Open your existing Google RSVP spreadsheet while signed into its owner/editor account.
2. Choose **Extensions → Apps Script**.
3. Delete the default code in `Code.gs`, and paste the full code from this repository's **[google-apps-script/Code.gs](google-apps-script/Code.gs)**.
4. Click **Save**. From the function dropdown at the top, select **setupRsvpSheet**, click **Run**, and approve the Google permission requests. This creates an **RSVP** tab inside your existing spreadsheet (and doesn't overwrite the other tabs).
5. Click **Deploy → New deployment → Select type: Web app**. Set **Execute as: Me**, **Who has access: Anyone**. Click **Deploy** and authorize if asked.
6. Copy the **Web app URL ending in `/exec`**. This is the only link needed to finish the website connection. You can send it in ChatGPT and the website can be updated directly, or replace the empty string in the website's `index.html` at `const DREI_RSVP_WEBAPP_URL = "";` and commit to main.
7. To enable the **January 7, 2027 email reminder**, return to the Apps Script editor, select **installReminderTrigger**, click **Run**, and approve the permissions. This installs one daily trigger, but emails are sent only on January 7, 2027 to parents who opted in.

### How RSVP works
- Families select **Yes / Maybe / No**.
- They enter children's first names (comma-separated). The website automatically calculates the **child count** — adults and nannies are NOT counted.
- They provide a parent email and mobile number, with optional food allergies and optional email reminder permission.
- Form responses are privately stored in the **RSVP** tab of your Google Sheet; the same parent email can update an RSVP, avoiding double-counting.
- The website reads **only totals**: number of children coming and number of children maybe, and does NOT expose names, contact info or individual responses.
- The Apps Script sends an automatic acknowledgement email from **your authorized Google account** where quotas allow. It references 5 PM as tentative, not confirmed.
- The site verifies a receipt ID exists before telling visitors their RSVP was recorded.

### Important privacy and reliability
- **Keep your Google spreadsheet "General access" set to "Restricted."** Do not publish its rows or embed the response Sheet itself in the public website.
- Google Sheets and Apps Script are hosted by Google; the source code in this repo has no spreadsheet ID, password, child names, or private contacts.
- An Apps Script web app configured for "Anyone" permits public submissions (which is necessary for guests without Google sign-in). Basic rate controls and a hidden honeypot reduce bot submissions but cannot fully prevent abuse.
- Mail sending has [Google Apps Script daily quotas](https://developers.google.com/apps-script/guides/services/quotas); an acknowledged submission could be saved even if email delivery fails. Check the RSVP spreadsheet if someone reports missing email.
- Google can change Web App behavior, including anonymous access. Test with a parent/guest not signed into your Google account before distributing the invitation.
- The live count is not connected until the Web app URL is added to index.html. Dashes (**—**), not fake counts, appear until then.
- If the actual start time changes from 10:00 AM–12:30 PM (room celebration begins 10:30 AM) confirmed, update the RSVP/email script's `BIRTHDAY_TIME` (keep the birthday countdown on January 8) in the Apps Script, then deploy a new Apps Script version.

## Suggested columns
The backend automatically creates:
`Updated at (UAE)`, `Receipt ID`, `Parent email`, `Parent mobile`, `Children first names`, `Children count`, `RSVP`, `Notes`, `Reminder opted in`, `Confirmation emailed`, `Reminder emailed`.

Privacy note: children's first names only, not full names, are needed for birthday coordination.


## Private RSVP administration — edit, remove, and see the children coming

1. Open the existing spreadsheet and select **RSVP** tab. Row 1 contains the column headings.
2. **Column E** lists children's first names; **F** is how many children; **G** is their RSVP status (**Yes / Maybe / No**). **C** is their parent's email; **D** their phone.
3. **Correct mistakes:** edit E (names), F (count), or G (status) directly in the affected row. If you edit child names, update F to match the number of children. The website's public totals recalculate automatically.
4. **Remove an invalid entry:** select the entire row number on the left and use **Delete row** (not just Clear contents) to avoid empty/partial records. Deleting a record also updates the public totals at the next refresh.
5. **Let a guest update:** they can submit the form again with the same email. The script updates the existing record instead of adding a duplicate (this is convenient but it does not authenticate ownership of that email).
6. **Do not publish the spreadsheet**; public website displays only total children Yes and Maybe. Keep phone numbers and children's names private.

**Critical deployment reminder:** Updating `google-apps-script/Code.gs` on GitHub does **not** automatically update Google's deployed Apps Script. After replacing the script content in Google Apps Script with the revised code, select **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. This keeps the same /exec URL and ensures new confirmation/reminder emails show the confirmed 10:00 AM–12:30 PM (room celebration begins 10:30 AM) schedule. Existing sent emails do not update retroactively.


## Organizer: see, edit and delete guest RSVPs

Open the **private Guest Dashboard** in the existing sheet:
https://docs.google.com/spreadsheets/d/1BRIy0lFIcnPgFFin8N9bl_v4eINs4gwXpzlxyqFaoXk/edit#gid=2027010801

The dashboard displays:
- Number of children confirmed (not adults)
- Number of children maybe
- Families who have responded
- Children's first names, response status and parents' contact details (private organizer only)

To correct or delete a response, open the **RSVP** tab (source of truth):
https://docs.google.com/spreadsheets/d/1BRIy0lFIcnPgFFin8N9bl_v4eINs4gwXpzlxyqFaoXk/edit#gid=2049952457

- **Edit:** change the correct child's name(s) in column **E**, child count in **F**, or Yes/Maybe/No in **G**. Update F when changing E. Correcting an email in column C affects which address future edits match.
- **Delete:** select the erroneous response's entire row number and use **Delete row**; do not merely clear one cell. The dashboard and website counts will update (the website refreshes roughly every 90 seconds or on reload).
- **Guest self-correction:** a family can resubmit using the same parent email, and the web app updates the existing response instead of adding another.
- **Privacy:** never publish the spreadsheet or share an editor link with guests. Give guests the public birthday website only.

### Confirmed timing

- Drei's actual birthday: Friday, **January 8, 2027**. The website countdown ends at midnight UAE time on January 8.
- Leo & Loona party: Saturday, **January 9, 2027, 10:00 AM–12:30 PM (room celebration begins 10:30 AM)**.
- IMPORTANT: GitHub's `google-apps-script/Code.gs` source now contains the correct confirmed time, but updating the GitHub source does **not** change the already deployed Google Apps Script. In your Apps Script project, update `BIRTHDAY_DATE` and `BIRTHDAY_TIME` at the top of `Code.gs`, then **Deploy → Manage deployments → Edit → New version → Deploy** to ensure email confirmations/reminders show the new time. The web app `/exec` URL usually remains the same if you edit the existing deployment.
