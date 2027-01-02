# Our Life 2027

[Development history and commit guide](HISTORY.md)

Eliana Grace and Elias Valor share Us. The app uses Eliana and Elias for everyday labels and greetings, EG and EV for initials, and both full names on the cover and footers. Each personal planner has its own calendar, vision board, journal and tasks. To share an item intentionally, create it in Us. The planner starts blank and uses the device's local date. Outside 2027 it opens on 4 January 2027.

For a new member, see [Register and invite a partner](#register-and-invite-a-partner). For this computer's existing cloud project, use [Enable registration on the linked project](#enable-registration-on-the-linked-project).

## Local review

Use Node 24 and Chrome. From the project folder in VS Code run

```powershell
npm ci
npm run dev
```

Open the local URL Vite prints. The original empty start.py remains untouched. In demo mode, IndexedDB stores data and photos in this browser profile at this particular origin including the port. Everyone using that profile can open all three spaces. Use sample information only. Clearing site data erases it. Changing origin or switching to Supabase starts a separate dataset.

- Pick a date before capturing tasks. Click any task text to edit, promote or delete it. Up to three priorities per day. The task ring counts all tasks on the selected day.
- Use Today & Week or Calendar to add time blocks. Use the weekly list to change the selected day. A dot marks a day with tasks or events.
- The welcome illustration plays once when you open the planner. Tap it, choose Skip intro or press Escape to continue. Use Replay welcome in the sidebar to see it again. The system reduced-motion setting skips automatic playback.
- The focus session is 25 minutes. The star moves along the wave as time passes and stops when paused. The timer saves its end time so returning after closing the tab shows the remaining time.
- Choose a face in Mood check-in. Select any feelings and save the optional note. Faces and feelings save on selection. Use a weekday to revisit it or Clear check-in to remove that date’s mood, feelings and note. [Personal habits](#edit-your-habits) start with Prayer, Movement and Reading. Older water entries are ignored and excluded from progress.
- Open [Vision](#make-a-vision-collage) to turn your photos and written wishes into a scrapbook.
- The weather card defaults to Sydney. Use the city button to search, then choose a result. [Open-Meteo](https://open-meteo.com/en/docs) provides modelled current conditions, Celsius highs and lows, and the city's local reading time. The card checks every 15 minutes while visible, on return and on request. An unavailable update is labelled. The [city search](https://open-meteo.com/en/docs/geocoding-api) sends search text to Open-Meteo and the forecast sends city coordinates. No GPS permission is requested. The selected city stays on this device for that profile.
- Weather and Steps follow the actual day. Tasks, check-ins, printouts and calendar entries follow the planner date. Use Enter steps or change goal to log a total for today and set your daily target. The initial goal is 8,000. See [phone setup](#phone-step-sync) for optional device imports.
- The to-do list belongs to Our Life. Open two tabs at the same address to see local changes without reloading. Personal and shared lists stay separate. Cross-device updates require the account setup below. There is no integration with Apple Reminders or Google Tasks.
- Vision and Habits & wellness share a monthly Life balance flower. Each rating grows a petal. Tap your current rating again to clear it. These personal ratings stay out of Us.
- Use [goal cards](#goal-cards) to plan small steps. Use the pencils on Roadmap to change quarterly themes.
- Write saves daily prompts and a Monday-based weekly review. Shared check-ins use the selected month. Photos are resized to 1400 pixels on the longest edge and stored as JPEG. Keep originals separately.
- In Us, mark moments in This week together. They reset at the start of each Monday-based week, and you can revisit them by changing the date. Another cycles through date ideas. Plan date opens an event you can change before saving.
- Add photos and notes in Memories. The shared overview shows the selected month’s photos and captions. Use Master plan → Photos for our plan to choose shared memory photos for the cover, vision board and year in review.
- In Master plan, expand a prompt group to read the saved responses or use its pencil to write. The Eliana and Elias columns on the shared pages contain only text entered in Us. The year-end questions are in Year in review.

## Goal cards

In Eliana, Elias or Us, open **Goals → Add a goal**. You can start with a title and build the checklist as you go. Choose a card colour, life area, target date and annual or quarterly period. Us has room for three shared goals with an owner for each.

- Enter a task in **Next small step**, optionally pick its due date, then press **+**. Tick a step on the card to finish it. Untick it to reopen it.
- The pencil opens the editor for the goal, its actions and quarterly milestones. You can also delete a goal here. Step dates appear in the corresponding personal or shared printout.
- Each card shows the fraction of steps finished. A goal stays active until it has at least one step and all steps are done. Use **Active** and **Complete** to filter the board. The Overview goal ring counts completed steps across all goals.

Overview shows the first three cards. Choose **View goals** for the full board. New personal layouts include **My goals**. If you already saved a custom layout, use **Overview → Customize → Choose blocks → My goals → Save layout** to add it without changing your other choices.

## Overview scenes

Open **Overview → Scenes** to preview Koi pond, Flower meadow, Still lake or Snow village. Choose **Day**, **Night** or **Auto**, then **Save scene**. Auto uses daylight from 6 am until 7 pm on your device. Each planner remembers its scene. Both people see the same choice in Us when connected to the same shared planner.

Tap a labelled flower, star or lantern to tick a habit for the selected day. Tap again to undo it. The weekly grid and its day counts update with the scene. In Us the markers update **This week together** for the selected week. Hiding the corresponding block in Customize hides its markers too.

Use the pause button beside **Scenes** to stop the scenery across all three planners on this device. System reduced motion keeps the scene still. You can still use its markers.

## Edit your habits

Open Eliana or Elias. In **Overview**, tap the pencil beside the daily habit count in the scene. You can also choose **Weekly habits → Edit habits** in Overview or **Habits & wellness**. The latter works even if the block is hidden.

- Tap the icon to choose another, edit the name and use the arrows to move a habit. Choose **Add habit** to start a fresh row. Select **Save habits**. Renaming keeps the same history.
- Archive a habit to take it out of the tracker, daily progress and wellness printout. In **Archived habits**, choose **Restore** and save to bring back its checkmarks. If you archive everything, use **Edit habits** on the weekly card to start again.
- The scene shows three at a time. Tap the group number to view the next three. The daily total counts all active habits, including those on other pages. The three weekly moments in Us remain separate.
- Checking, unchecking and completing a set each play a different water drop after the save succeeds. This also works on the weekly grid and in Us. Device volume and browser playback rules apply. The layout sound preference only affects arranging blocks.

## Make a vision collage

1. Open your own **Vision → Add photos**. Select one image or a batch. Use **Add vision** for a captioned photo or a written wish. Only items added to this personal Vision space appear, including earlier uploads. Use JPEG or PNG if your browser cannot read a phone photo.
2. **Collage** is the default layout. If you previously selected Gallery, open **Personalise board → Layout → Collage → Save board**. Here you can also set the title, words to live by and whether to show file names on the collage. Without a motto it uses your Identity or Values text if available. Check this before sharing a copy.
3. Tap **Rearrange** to change the composition. The planner remembers the arrangement and leaves the gallery order intact. Tap any photo to change its caption, adjust **Collage framing**, replace it or remove it. Choose **Fit the whole photo** to keep every edge in view.
4. Choose **Save board**, then **Print board → Print / Save PDF**. The preview uses the same composition as the editor. On a smaller screen, **Zoom in** lets you pan across the board and **Fit board** returns to the full view. Zoom does not change the design or print size.
5. **Print / Export** includes the saved design in **All except journal**. Choose **Vision collage** or **Vision gallery** for just the board, depending on your layout. The browser’s Print command from a populated Vision page prints only the board. Wait for photos to load before using browser print. The in-app print button waits for the photos and warns if any are unavailable.
6. Each board page uses the same 273 × 175 mm area on a landscape A4 sheet. The title and page count sit in the margins. Collage fits up to ten items. Gallery fits eleven plus the motto. Imported names visible only on hover stay off the collage printout. **Vision worksheet** is a separate six-item writing layout. Empty boards and blank copies provide space for sketches.

## Daily gratitude and “I am” affirmations

Choose a date in Overview. Tap a numbered line to edit it, or use the pencil to start at the first blank line. Each list has five spaces. Enter moves to the next line. Use **Save** to keep any number of entries. To remove an entry, clear its text and save. The number at the top and the hearts or stars show how many lines are filled.

For affirmations, type a complete statement or the words after “I am”. For example, entering “learning to be patient” saves “I am learning to be patient”.

Eliana and Elias have separate lists for every date. In **Us**, you both edit the same five gratitude lines and five affirmations for the day. Entries stay in the space where you wrote them. The lists are separate from Journal, Check-in and the paper exports. In local demo mode, anyone using that browser profile can view all three spaces.

## Customize Overview

Open **Customize** beside the date in Overview.

1. Select **Choose blocks**. Tick the blocks you want to keep. **Hide all** gives you a clean start, and **Show all** brings everything back in the current order. The eye on a card hides just that card. Use the hidden block buttons to restore it. Hiding a block keeps the saved entries.
2. Drag a grip or a card to rearrange the previews. On a touch screen, drag the grip immediately or hold a card briefly before moving it. Swipe normally to scroll. You can also use the up and down buttons or focus a grip and press Space, an arrow and Space again.
3. Choose whether personal weather appears in the greeting, as a block or stays hidden. **Reset layout** restores the default order, visibility and weather placement.
4. Select **Save layout** to keep changes or **Cancel** to discard them. Escape cancels an active drag. Press Escape again to leave the editor.

**Sound on** and **Sound off** control the short pop effects for layout editing. This preference applies immediately to all three spaces on this browser, even if you cancel a layout edit. The effects are bundled with the app. Reduced motion removes the extra animation.

Eliana and Elias each have their own saved layout. The Us layout applies to both. Layouts use the same storage and version checks as tasks. In the demo they remain local. With Supabase configured, they belong to the corresponding signed-in planner. Hiding Steps in Overview leaves it available on Habits & wellness. The block choices do not change printing.

## Print an individual planner

Open Eliana or Elias, choose the date, then Print / Export. All except journal creates six base sheets for the day, Monday-based week, Vision, life plan, goals and wellness. The layouts use the owner's colours. Vision uses one sheet per visible board page. Goals adds one for each group of three. Individual sections and a blank version are available.

Wellness prints up to six active habits per sheet alongside the week's moods and recorded step counts. Only **Private journal only** prints the selected date's journal, mood note, feelings and the weekly review. Check the preview before saving or sharing a file. Use the same landscape settings below for all three planners. Print from a desktop browser for the tested PDF path.

## Print your relationship planner

Choose Us → Print / Export. Set the planner date first. It selects the month for the dashboard and check-in, the week for the connection checklist and the starting date for upcoming events. The dashboard lists the first three priorities in the month and the next three events. The roadmap includes dates for the whole year.

Choose All sheets, a group or one numbered sheet. Blank copy temporarily hides all entries for a handwriting version. The cover and headings keep your names. Use Print / Save PDF, select A4 landscape at 100% with no added margins, enable background graphics and turn browser headers and footers off. All content has a built-in inset. If your printer needs wider margins, choose Fit to printable area.

The base workbook uses 13 sheets at 297 × 210 mm. Six months fit on each memory page. The earliest memory from each month is shown first, with additional memories printed on extra sheets. Long fields marked “+ notes” also appear in full on A4 continuation sheets. Original sheet numbers stay consistent when printing individual pages. Only Us data is used. Private journals and balance ratings are excluded.

## Register and invite a partner

**For Eliana and Elias** use the email and password linked to your original accounts. If you need a password, **Set or reset password** requests a [private email link](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail) once mail delivery is configured. Keep using your original addresses. Creating a different account would start an empty planner. Your existing Us space is already paired.

**For new members** choose **Register**, enter a first name, optional last name, palette, email and a password of at least 12 characters. Open the confirmation link in your inbox. If it opens on another device, return to the planner on your phone and sign in. The first verified sign-in opens your blank personal planner. You can use it without a partner.

1. Choose **Invite partner** at the top and enter your partner’s email. Select **Create invitation**. They will see your first name and email in their planner.
2. Use **Copy registration link** and share the link privately yourself. Invitations appear inside the app. The app sends no partner email. The link contains no personal address or access token. The invitation expires in seven days. Use **Cancel invitation** to withdraw it or correct the address.
3. Your partner uses that email to register or sign in. They open **Invitations**, check the sender and choose **Accept** or **Decline**. The link alone cannot accept a request. A new Us space appears for both people after acceptance. Return to the tab, refresh invitations or wait up to 30 seconds.
4. Add anything you both want to see in Us. Each person’s personal planner remains separate. Both partners can edit and print the shared contents. Accepting a partner ends other pending invitations for those accounts. This version supports one active partner per person and has no self-service separation or partner replacement.

## Enable registration on the linked project

Building locally leaves the production site and Supabase settings unchanged. Publishing the approved branch to `main` triggers the Netlify production build. **Keep the original database. Skip the fresh project and code-based setup sections below.**

1. Run `npm run setup:registration` on the computer with `.env.local`. Open the generated `review/registration-setup.html` in your browser. It includes project links and a button to copy the SQL. This command works offline, uses the public project reference and makes no cloud changes. No new management token is required.
2. In the existing project's **SQL Editor**, run [registration.sql](registration.sql) in full. It expects the original `members`, `planners`, `albums` and policies to be in place. The migration is repeatable and keeps earlier accounts and records. Do not run `setup.sql` or `npm run setup:accounts` on the linked project for this update.
3. In **Authentication** configure a [custom SMTP sender](https://supabase.com/docs/guides/auth/auth-smtp) for confirmation and password emails. Supabase's default service only sends to addresses belonging to the project team. Use a verified sender and enter SMTP credentials only in the dashboard. Use the [planner account emails](#planner-account-emails) for the sender name, signup and recovery designs. Keep the Supabase confirmation link. No password, OTP, management key or SMTP credential belongs in chat, Git or Vite.
4. In [URL Configuration](https://supabase.com/docs/guides/auth/redirect-urls), use `https://celli-life-planner.netlify.app/` as the Site URL and allow that exact redirect. For local testing on a test project allow `http://127.0.0.1:5173/` and use that exact address. Remove temporary redirects when done. Native builds send email links to the production website. Set the public `VITE_PLANNER_ORIGIN` before a native build to use another reviewed HTTPS origin.
5. In [Authentication settings](https://supabase.com/docs/guides/auth/general-configuration) enable email/password and **Confirm email**. Keep anonymous sign-in off. Disabling email confirmation would let people claim other addresses. Review signup and email rate limits. Use disposable accounts on a test project for the checks below before opening production.
6. After approval, deploy with the two public Supabase build variables in [Netlify release](#netlify-release). Confirm the landing page offers **Sign in** and **Register**. Enable **Allow new users to sign up** and repeat the checks with test accounts before sharing the link. To pause new registrations, turn that setting off. This preserves existing logins and records.

### Planner account emails

The sender name is **Our Life Planner**. Your current SMTP email address stays visible to recipients. Supabase supplies the private link in each [email template](https://supabase.com/docs/guides/auth/auth-email-templates). This update affects signup confirmation and password setup or recovery. Partner invitations remain in-app. No Netlify deployment is needed.

**Apply through the dashboard without an access token**

1. Run `npm run preview:emails` and open `review/planner-emails.html` in your browser. The page has previews, copy buttons and links to your project. Its example buttons cannot sign anyone in.
2. Open [SMTP settings](https://supabase.com/dashboard/project/_/auth/smtp). Paste **Our Life Planner** into **Sender name** and save. Keep the sender address and SMTP credentials unchanged.
3. In [Email Templates](https://supabase.com/dashboard/project/_/auth/templates), select **Confirm signup**. Copy the matching subject and HTML from the preview page. Paste the HTML into the source editor, replacing the entire old template, and save. Repeat for **Reset password**. Confirm each button has the exact `{{ .ConfirmationURL }}` placeholder. If reverting, paste back your previous subjects and HTML.
4. After saving, use test inboxes you control to check delivery, the sender line, both links and mobile rendering. Some mail clients show a solid colour instead of the decorative hills. Link tracking can interfere with one-use links, so keep tracking off for these emails.

**Apply through the private VS Code terminal**

On the original linked computer, `npm run setup:emails -- --check` validates the local project match offline. To apply through the [Supabase Management API](https://supabase.com/docs/reference/api/v1-update-auth-service-config), run `npm run setup:emails` and enter a short-lived [personal access token](https://supabase.com/dashboard/account/tokens) at the hidden prompt. Revoke it when finished. Keep credentials out of chat and Git.

The command saves a backup of the five previous presentation fields under ignored `review/email-appearance-before-*.json`, changes only those fields and reads them back for verification. It preserves existing SMTP credentials, signup settings and other templates. No account is created or email sent. Running the command again with the same settings skips the update. To edit either design later, change `emails/templates.mjs`, rerun `npm run test:emails`, then use one of the two methods above.

### Member privacy checks

Run `npm run test:registration`. It uses local PostgreSQL via PGlite and Chrome sessions with simulated Supabase Auth, REST and email delivery. It exercises the real database functions and access policies. For a hosted test, use two new pairs of test addresses in separate browser profiles with sample information.

- Check that an unverified address cannot open a planner. Confirm each email and test password recovery. Open a solo planner and verify there is no Us switch or shared print option. Try an invitation before the recipient registers, a cancellation and a decline. Accept from the intended verified account.
- Make a private task, vision photo and journal marker per account. Add distinct shared goals, tasks and memories in each pair. Check changes in both directions with a second browser open on the same space. Verify that updates arrive promptly before the 15-second fallback and that personal and shared printouts stay separate.
- Check the actual [row policies](https://supabase.com/docs/guides/database/postgres/row-level-security) independently in SQL Editor. Run this transaction once per test UUID. Expect only one account row, its personal planner and, after acceptance, its own shared planner. Only its own two album prefixes should appear. The final update must return zero rows.

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','TEST_USER_UUID',true);
select personal_space,shared_space from public.planner_accounts;
select space from public.planners;
select distinct (storage.foldername(name))[1] from storage.objects where bucket_id='albums';
update public.planners set version=version+1
  where space in ('Eliana','Elias Valor','Us','OTHER_PAIR_SPACE','PARTNER_PERSONAL_SPACE')
  returning space;
rollback;
```

- Replace the last two sample space names with the actual IDs of the other test pair and the partner’s personal row. Use only test data. With each user's signed-in Storage client, confirm download, upload and delete are blocked outside the caller's own folders. Check both original accounts still see only their own planner and original Us. Never use a service key for these checks.

## Set up a new free Supabase project

Use this path for a fresh project. Follow the [manual account guide](#manual-account-setup) for an existing setup. Creating a cloud account starts a separate blank planner. Your browser demo stays on its original browser and address. No local notes or photos are automatically copied.

1. Use Node 24 and run `npm ci` on a new checkout. In the project folder keep two distinct addresses in the ignored file `.env.accounts.local` under the names `OUR_LIFE_ELIANA_EMAIL` and `OUR_LIFE_ELIAS_EMAIL`, one assignment per line. They are already set on the original development computer. Confirm ownership and mapping privately before issuing codes.
2. Sign in to Supabase and make sure you have a Free organisation with a free project slot. If more than one is available, add `OUR_LIFE_ORG` with the intended organisation slug to that file. The setup checks the plan and [available regions](https://supabase.com/docs/guides/platform/regions), preferring Melbourne if offered and falling back to Sydney. It stops if neither is available. It leaves paid organisations alone.
3. In a private VS Code terminal run `npm run setup:accounts -- --check` to validate local input. Then run `npm run setup:accounts` and paste a short-lived [Supabase personal access token](https://supabase.com/dashboard/account/tokens) into the hidden prompt. The token authorises the [Management API](https://supabase.com/docs/reference/api/introduction). Keep it out of chat, shell command arguments, Git and Netlify. Revoke it when done. The command generates a random database password without saving it. Use the project dashboard to reset the database password if direct database access is needed.
4. The command creates Our Life 2027, disables public signup and anonymous login, runs the schema with temporary accounts and verifies RLS, private and shared storage, and shared Realtime updates in both directions. It attempts to remove the test accounts and files even after a failed check. The real addresses are linked only after verification. It writes public app settings to `.env.local`. An existing configuration is preserved. A local progress record in `.env.planner-setup.local` lets the command resume on this computer. If interrupted during user creation or cleanup, check the project for temporary accounts before resuming. Never replace the project reference with a different existing database.
5. The terminal displays a separate one-time [invite code](https://supabase.com/docs/reference/javascript/auth-admin-generatelink) for each unactivated account. No email is sent. Give each code privately to the intended owner after confirming who they are. Clear the terminal. Codes are configured to expire after one hour. Repeat the command on that computer for a fresh code if needed. Confirmed accounts are skipped.
6. Restart Vite with `npm run dev`. For an original owner with a private code, open the local site with `/#setup` appended to the origin, enter your address and code, and set a personal password of at least 12 characters. Use separate browser profiles. After the [code check](https://supabase.com/docs/reference/javascript/auth-verifyotp), the app saves your password and signs you in normally. From then on, sign in with email and password on each device. Use **Set or reset password** once email delivery is configured.
7. Check both accounts with the [acceptance checks](#two-account-acceptance-checks). For the reviewed Netlify release, set only the public `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local` in the site's production build environment, then deploy the approved branch. Rebuild the native apps using [phone step sync](#phone-step-sync). The setup command does not deploy or send invitations.

### Resume a paused setup

Keep the setup files on the same computer. Check the saved stage with `npm run setup:accounts -- --check`. If it reports `checking`, the database has already been set up. The two test accounts still need to pass verification before the script links your accounts.

Run `npm run setup:accounts` again from this project in a private VS Code terminal. Paste your valid Supabase token only into the hidden prompt. The command checks the saved project and resumes there. Leave the existing project and `.env.planner-setup.local` in place. Do not run the SQL again. If the command reports unexpected users, stop and check the project's Authentication user list before resuming. Preserve any real accounts.

The script waits for the Postgres subscription and retries a missed notification once. If the check still fails, keep the final error line private until you have removed any identifiers. Check the Realtime logs and confirm `public.planners` is in the `supabase_realtime` publication. See [Supabase’s guide to missed notifications](https://supabase.com/kb/troubleshooting/realtime-postgres-changes-troubleshooting). Leave row-level security enabled.

### Replace a setup code

If an invitation code appears in a chat or screenshot, run `npm run setup:accounts` again on the same computer with a valid temporary token in the hidden prompt. The linked project keeps both memberships. Supabase generates a fresh invitation for each pending account. Give only the newest code to its owner privately. After setup, clear the terminal and revoke the temporary management token in [Supabase account settings](https://supabase.com/dashboard/account/tokens).

The command skips activated accounts. If someone has already confirmed an account unexpectedly, pause and check Authentication in the Supabase dashboard before adding personal information. Do not send codes, passwords or terminal screenshots for troubleshooting.

## Manual account setup

First and last names are defined separately in `people.js`. The existing storage IDs `Eliana` and `Elias Valor` are independent of the visible names. Keep those IDs unchanged in the database and album paths.

Existing installations keep the second member’s original database row, local storage key and album paths. The planner displays Elias and recognises existing task and goal owners, relationship answers and check-ins. Keep the same browser profile and local address to reach local entries. For older Supabase projects use the stored member name in the SQL checks below and leave existing identifiers unchanged. Never rerun setup.sql against a populated database.

For an existing installation with the membership and RLS policies already in place, run only `enable-realtime.sql` in SQL Editor to publish planner updates. Check both the publication and policies before testing. See [Supabase Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes).

For a new installation use a fresh Supabase project. Test with disposable accounts and sample records first. The SQL assumes an empty project without existing permissive policies. Follow the [Supabase key guide](https://supabase.com/docs/guides/getting-started/api-keys), [row security guide](https://supabase.com/docs/guides/database/postgres/row-level-security) and [storage policy guide](https://supabase.com/docs/guides/storage/security/access-control).

1. In Supabase Authentication enable email/password. Disable public sign-ups. In Users use Add user → Create new user twice, once per email. Each person should enter a unique password privately. Confirm both addresses through the admin flow after checking ownership. Record the two user UUIDs. Use the normal Sign in button if an administrator has already created your password account.
2. In SQL Editor paste setup.sql. Replace ELIANA_UUID and ELIAS_VALOR_UUID with the matching UUIDs, retaining the quotes. Run once. Verify both members, the three planners and the private albums bucket. Verify that public.planners is in the supabase_realtime publication. Ensure the Data API is enabled for public.
3. Copy the Project URL and publishable key from Connect or project settings into an untracked .env.local in the project root.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

4. Restart Vite. With either variable present the app requires cloud configuration. Never put secret keys, service-role credentials, account passwords or database URLs in Vite variables. Browser builds expose VITE_ values.
5. Sign in using two separate browser profiles. Only the linked personal space and Us should appear. A subscription to updates for the active space triggers a fresh read through RLS. The planner also refreshes on window focus and every 15 seconds. Refreshes pause while a dialog is open or a save is in progress and resume when it ends. Each space uses one versioned JSON document. If a concurrent save fails, copy unsaved text before reloading and reapply it. There is no offline cloud queue. A failed save after upload can leave an unused private object. Review storage before deleting any unused files.
6. Run the isolation checks below before entering personal data. Use a separate fresh production project for real accounts or repeat the setup with those accounts on a clean project.

### Two-account acceptance checks

Run `npm run test:policies` first. It runs setup.sql and the repeatable publication migration in disposable PostgreSQL via PGlite, with simulated roles, subjects and storage metadata. It checks private and Us updates, restricted album access, version conflicts, anonymous access and an unlinked user. This cannot verify deployed Auth, the Storage API, WebSocket delivery or a physical device.

- Sign in to the same test identity on two separate devices. Keep both on Overview with the same date and no editor open. Add, edit, complete and delete a task. Verify each change appears promptly on the other screen without refreshing or waiting for the 15-second fallback. Repeat in Us with one account on each device, then on the second personal identity. A subscription indicator alone cannot confirm delivery.

- In separate profiles create distinct private tasks, journal markers and vision photos. Verify both after reload. Add a shared goal, event and memory photo as Eliana. Check that Elias can see and edit them. Verify the changes back in Eliana's browser. Confirm the shared PDF contains neither journal marker.
- Verify enforcement independently of the UI. In Supabase SQL Editor run the following as a single transaction with the first account UUID substituted. Repeat for the second account, swapping the stored identifiers `Eliana` and `Elias Valor`. Expect exactly the signed-in name plus Us, no rows from the attempted update and no partner photo paths. Make sure the partner has uploaded a photo before testing.

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','ELIANA_UUID',true);
select space from public.planners;
update public.planners set version=version+1 where space='Elias Valor' returning space;
select name from storage.objects where bucket_id='albums' and name like 'Elias Valor/%';
rollback;
```

- In each account use the Storage API with that user's session to check download of the partner's known private photo path is denied. Verify upload to the partner folder fails. Sign out and check no planner opens. Do not release if any check fails.

### For Elias Valor

Once the approved hosted version is configured, open the site on your own device. Sign in with your own registered email and password. If you see Local demo, stop before entering private information. Choose Elias for private entries or Us to share. Sign out on shared devices. No Netlify or Supabase dashboard access is needed.

## Phone step sync

The website supports manual entries and can show totals saved by the signed-in app. Installing the website as a home-screen shortcut does not give it access to the phone's health store. The mobile builds use [Capacitor Health](https://github.com/Cap-go/capacitor-health), [Apple HealthKit](https://developer.apple.com/documentation/healthkit) for Eliana and [Health Connect](https://developer.android.com/health-and-fitness/health-connect/read-data) for Elias.

### Prepare the mobile projects

1. Verify the Supabase test setup and isolation above. On each development computer use the same repository, Node 24, `npm ci` and the two public test project values in `.env.local`. The compiled apps bundle those values and the current web code. The local demo disables phone readings. Keep passwords and all signing files outside Git.
2. **Eliana's iPhone** requires a Mac with Xcode and an Apple signing team that can provision HealthKit. On that Mac run `npm run mobile:ios` and then `npx cap open ios`. Select the App target, set the team and a unique bundle identifier, and check Signing & Capabilities for HealthKit. Check that the App target uses `App/App.entitlements` and Info.plist has the step read description. Run the app on the paired iPhone with iOS 16 or later. Open Health and confirm that Steps has a reading for today.
3. **Elias's Android** requires Android Studio, the Android SDK with platform 37 for this project and a compatible phone with Health Connect available. Run `npm run mobile:android` then `npx cap open android`. Let Gradle sync, inspect the merged manifest to ensure the only health permission is `android.permission.health.READ_STEPS`, and run on the connected phone. Check that Health Connect is enabled and a step source has recorded data for today.
4. Run the corresponding mobile script again when web code or public settings change. It builds the web files and creates or updates the local native project, then runs Capacitor sync. Build and install the updated app on the phone. The generated `ios/` and `android/` folders are ignored. Track any lasting changes to the templates in `mobile.mjs`. A Netlify deployment alone does not update installed apps.

### Connect, check and disconnect

Sign in with the matching personal account. Open Steps on Overview or Habits & wellness. Read [Step privacy](public/privacypolicy.html), choose Connect Apple Health or Connect Health Connect and allow reading steps only. Use Sync now to retry. If the total is missing, check the phone's permissions and step source before retrying. Manual entry is available while disconnected.

The app requests an aggregate from local midnight to now. It stores the date, daily count, source and update time in the personal planner when first connected or when the reading changes. It checks on opening the card's page, returning to the foreground and every five minutes while that page is open and visible. There is no continuous background service or historical backfill. A new reading replaces that day's total, including any manual value. The goal remains editable.

Check the total against the phone and a second signed-in browser. Deny permission and confirm a previously saved count survives. Check both personal accounts, verify that neither the other person's space nor Us contains those totals, and test a manual value and a changed goal. **Disconnect** stops automatic checks on that device. Revoke the health permission in phone settings too. Use Enter steps or change goal → Remove saved totals to delete planner counts. Disconnect other linked devices first so they cannot re-import. Original phone records are unaffected.

## Build and release

Run `npm run build` with your intended settings and `npm test`. Demo tests build separate local copies with cloud configuration disabled under `review/`, leaving the configured `dist/` intact. The main browser test launches an isolated Chrome profile via Vite preview, creates temporary records, runs axe checks and writes screenshots and PDFs under ignored review/. Repeat on real phones and iPad Safari before release.

| Command | What it checks |
| --- | --- |
| `npm run test:vision` | Saved collage and gallery geometry, phone zoom, framing, caption visibility, direct printing, standalone and full A4 exports |
| `npm run test:goals` | Checklists, dates, progress, filters, print preview, separate spaces and previously saved layouts |
| `npm run test:scenes` | Scenes, audio, habit editing and history, wellness printing, reduced motion, accessibility and responsive layouts |
| `npm run test:layout` | Drag controls, keyboard navigation, touch scrolling, audio, visibility and daily lists |
| `npm run test:setup` | Simulated project setup and recovery, including delayed or missing Realtime notifications using the installed Supabase client |
| `npm run test:emails` | Offline previews, secure link placeholders, mobile rendering, accessibility, copy actions and simulated email configuration |
| `npm run test:registration` | Registration, confirmed email callbacks, recovery, invitations, multiple couples, private albums and prints |
| `npm run test:policies` | Disposable database and storage policy checks |
| `npm run test:phone` | Signed-in interface with simulated Auth, database, Realtime and native steps |

The phone test builds a separate copy under review/. It cannot verify a live project or phone.

### Where to customise the planner

- `Login.jsx` and `login.css` control registration, sign-in and recovery. `Directory.jsx` maps accounts and partner seats to names. `Partners.jsx` handles invitations. `registration.sql` enforces access to planners and album folders.
- Shared styles live in `style.css`. Personal theme variables and layouts live in `personal.css`. See `interactions.css` for focus, habit and task animations.
- `Overview.jsx` and `overview.css` control block placement and visibility. The layout sounds use `layoutSounds.js` and `public/layout-pops.wav`.
- `Goals.jsx` and `goals.css` define goal cards. `Scenes.jsx` and `scenes.css` handle scene controls and markers. `scenery.js` draws the illustrations.
- `Habits.jsx` and `habits.css` define the editor. `habitSounds.js` plays the effects from `public/habit-drops.wav`. The original three habits retain their numeric log keys. Each added habit has a permanent ID.
- `Collage.jsx` and `collage.css` share the artwork between Vision and A4 export. `usePaperScale.js` scales the editor and print previews without reflowing the design.
- `DailyReflections.jsx` and `reflections.css` contain the five-line editors and cards. `Moments.jsx` and `moments.css` contain the welcome and dashboard interactions.
- `Personal.jsx` and `Weather.jsx` contain personal cards. `phone.js` handles step queries and `data.js` manages versioned persistence and refreshes.
- `PrintBook.jsx` and `paper.css` define print and preview layouts. `workbook.js` shares prompts between the editor and paper sheets.

### Netlify release

The approved site is [celli-life-planner.netlify.app](https://celli-life-planner.netlify.app/). Netlify builds GitHub `main` from the repository root with `npm run build` and publishes `dist`. Confirm the release is approved and check the remote branch before pushing. The [production context in netlify.toml](https://docs.netlify.com/build/configure-builds/file-based-configuration/) defines only the linked Supabase URL and [browser publishable key](https://supabase.com/docs/guides/api/api-keys). These values are public in the built app. Keep secret keys, management tokens, private addresses and SMTP settings out of the repository and the frontend.

When changing the backend or rotating a publishable key, update these two production values and your ignored local settings, then rebuild. Preview builds without their own public settings use local demo mode. Old demo data remains in the original browser. Signing in does not upload that data. Verify the published commit, sign-in, registration, account isolation and A4 output on the approved release.

