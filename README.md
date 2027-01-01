# Our Life 2027

[Development history and commit guide](HISTORY.md)

Eliana Grace and Elias Valor share Us. The app uses Eliana and Elias for everyday labels and greetings, EG and EV for initials, and both full names on the cover and footers. Each personal planner has its own calendar, vision board, journal and tasks. To share an item intentionally, create it in Us. The planner starts blank and uses the device's local date. Outside 2027 it opens on 4 January 2027.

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
4. **Print / Export → Vision collage** prints the scrapbook separately on A4 landscape sheets. Collections larger than ten items spread across additional sheets. The regular **Vision** sheets retain space for writing, with six entries per page.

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

Open Eliana or Elias, choose the date, then Print / Export. All except journal creates six base sheets for the day, Monday-based week, Vision, life plan, goals and wellness. The layouts use the owner's colours. Vision adds another sheet for each group of six images or entries. Goals adds one for each group of three. Individual sections and a blank version are available.

Wellness prints up to six active habits per sheet alongside the week's moods and recorded step counts. Only **Private journal only** prints the selected date's journal, mood note, feelings and the weekly review. Check the preview before saving or sharing a file. Use the same landscape settings below for all three planners. Print from a desktop browser for the tested PDF path.

## Print your relationship planner

Choose Us → Print / Export. Set the planner date first. It selects the month for the dashboard and check-in, the week for the connection checklist and the starting date for upcoming events. The dashboard lists the first three priorities in the month and the next three events. The roadmap includes dates for the whole year.

Choose All sheets, a group or one numbered sheet. Blank copy temporarily hides all entries for a handwriting version. The cover and headings keep your names. Use Print / Save PDF, select A4 landscape at 100% with no added margins, enable background graphics and turn browser headers and footers off. All content has a built-in inset. If your printer needs wider margins, choose Fit to printable area.

The base workbook uses 13 sheets at 297 × 210 mm. Six months fit on each memory page. The earliest memory from each month is shown first, with additional memories printed on extra sheets. Long fields marked “+ notes” also appear in full on A4 continuation sheets. Original sheet numbers stay consistent when printing individual pages. Only Us data is used. Private journals and balance ratings are excluded.

## Set up a new free Supabase project

Use this path for a fresh project. Follow the [manual account guide](#manual-account-setup) for an existing setup. Creating a cloud account starts a separate blank planner. Your browser demo stays on its original browser and address. No local notes or photos are automatically copied.

1. Use Node 24 and run `npm ci` on a new checkout. In the project folder keep two distinct addresses in the ignored file `.env.accounts.local` under the names `OUR_LIFE_ELIANA_EMAIL` and `OUR_LIFE_ELIAS_EMAIL`, one assignment per line. They are already set on the original development computer. Confirm ownership and mapping privately before issuing codes.
2. Sign in to Supabase and make sure you have a Free organisation with a free project slot. If more than one is available, add `OUR_LIFE_ORG` with the intended organisation slug to that file. The setup checks the plan and [available regions](https://supabase.com/docs/guides/platform/regions), preferring Melbourne if offered and falling back to Sydney. It stops if neither is available. It leaves paid organisations alone.
3. In a private VS Code terminal run `npm run setup:accounts -- --check` to validate local input. Then run `npm run setup:accounts` and paste a short-lived [Supabase personal access token](https://supabase.com/dashboard/account/tokens) into the hidden prompt. The token authorises the [Management API](https://supabase.com/docs/reference/api/introduction). Keep it out of chat, shell command arguments, Git and Netlify. Revoke it when done. The command generates a random database password without saving it. Use the project dashboard to reset the database password if direct database access is needed.
4. The command creates Our Life 2027, disables public signup and anonymous login, runs the schema with temporary accounts and verifies RLS, private and shared storage, and shared Realtime updates in both directions. It attempts to remove the test accounts and files even after a failed check. The real addresses are linked only after verification. It writes public app settings to `.env.local`. An existing configuration is preserved. A local progress record in `.env.planner-setup.local` lets the command resume on this computer. If interrupted during user creation or cleanup, check the project for temporary accounts before resuming. Never replace the project reference with a different existing database.
5. The terminal displays a separate one-time [invite code](https://supabase.com/docs/reference/javascript/auth-admin-generatelink) for each unactivated account. No email is sent. Give each code privately to the intended owner after confirming who they are. Clear the terminal. Codes are configured to expire after one hour. Repeat the command on that computer for a fresh code if needed. Confirmed accounts are skipped.
6. Restart Vite with `npm run dev`. Open the sign-in screen, choose **Use a setup code**, enter your address and code, and set a personal password of at least 12 characters. Use separate browser profiles. After the [code check](https://supabase.com/docs/reference/javascript/auth-verifyotp), the app saves your password and signs you in normally. From then on, sign in with email and password on each device. A confirmed account that needs a password reset requires administrator recovery.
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

Run `npm run build` and `npm test` with cloud variables absent. The main browser test launches an isolated Chrome profile against dist via Vite preview, creates temporary records, runs axe checks and writes screenshots and PDFs under ignored review/. Repeat on real phones and iPad Safari before release.

| Command | What it checks |
| --- | --- |
| `npm run test:goals` | Checklists, dates, progress, filters, print preview, separate spaces and previously saved layouts |
| `npm run test:scenes` | Scenes, audio, habit editing and history, wellness printing, reduced motion, accessibility and responsive layouts |
| `npm run test:layout` | Drag controls, keyboard navigation, touch scrolling, audio, visibility and daily lists |
| `npm run test:setup` | Simulated project setup and recovery, including delayed or missing Realtime notifications using the installed Supabase client |
| `npm run test:policies` | Disposable database and storage policy checks |
| `npm run test:phone` | Signed-in interface with simulated Auth, database, Realtime and native steps |

The phone test builds a separate copy under review/. It cannot verify a live project or phone.

### Where to customise the planner

- Shared styles live in `style.css`. Personal theme variables and layouts live in `personal.css`. See `interactions.css` for focus, habit and task animations.
- `Overview.jsx` and `overview.css` control block placement and visibility. The layout sounds use `layoutSounds.js` and `public/layout-pops.wav`.
- `Goals.jsx` and `goals.css` define goal cards. `Scenes.jsx` and `scenes.css` handle scene controls and markers. `scenery.js` draws the illustrations.
- `Habits.jsx` and `habits.css` define the editor. `habitSounds.js` plays the effects from `public/habit-drops.wav`. The original three habits retain their numeric log keys. Each added habit has a permanent ID.
- `Collage.jsx` and `collage.css` share the arrangement and artwork between Vision and the A4 collage.
- `DailyReflections.jsx` and `reflections.css` contain the five-line editors and cards. `Moments.jsx` and `moments.css` contain the welcome and dashboard interactions.
- `Personal.jsx` and `Weather.jsx` contain personal cards. `phone.js` handles step queries and `data.js` manages versioned persistence and refreshes.
- `PrintBook.jsx` and `paper.css` define print and preview layouts. `workbook.js` shares prompts between the editor and paper sheets.

### Netlify release

After explicit release approval, connect the reviewed Git branch to the intended Netlify site or merge into its configured production branch. Check the linked repository and branch before pushing. Use the repo root, npm run build and dist as configured in netlify.toml. Set the two public variables above in the intended Netlify build context. Rebuild after any variable change. Verify the login screen, account isolation and paper output on the approved build. No application server or Netlify functions are required.

