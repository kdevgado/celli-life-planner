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
- The focus session is 25 minutes. It uses a saved end time, so returning after closing the tab shows the remaining time.
- Use the pencil on Hydration to change the target for your space. The default is eight glasses. Toggling the weekly circle sets that date to the target or zero. Use the glass controls for precise changes.
- Vision and Habits & wellness share a monthly Life balance flower. Each rating grows a petal. Tap your current rating again to clear it. These personal ratings stay out of Us.
- A goal's percentage counts completed lead actions. Overall goal progress counts actions across goals. The shared planner allows three goals. Use the goal pencil for milestones and Roadmap pencils for quarterly themes.
- Write saves daily prompts and a Monday-based weekly review. Shared check-ins use the selected month. Photos are resized to 1400 pixels on the longest edge and stored as JPEG. Keep originals separately.
- In Us, mark moments in This week together. They reset at the start of each Monday-based week, and you can revisit them by changing the date. Another cycles through date ideas. Plan date opens an event you can change before saving.
- Add photos and notes in Memories. The shared overview shows the selected month’s photos and captions. Use Master plan → Photos for our plan to choose shared memory photos for the cover, vision board and year in review.
- In Master plan, expand a prompt group to read the saved responses or use its pencil to write. The Eliana and Elias columns on the shared pages contain only text entered in Us. The year-end questions are in Year in review.

## Print your relationship planner

Choose Us → Print / Export. Set the planner date first. It selects the month for the dashboard and check-in, the week for the connection checklist and the starting date for upcoming events. The dashboard lists the first three priorities in the month and the next three events. The roadmap includes dates for the whole year.

Choose All sheets, a group or one numbered sheet. Blank copy temporarily hides all entries for a handwriting version. The cover and headings keep your names. Use Print / Save PDF, select A4 landscape at 100% with no added margins, enable background graphics and turn browser headers and footers off. All content has a built-in inset. If your printer needs wider margins, choose Fit to printable area.

The base workbook uses 13 sheets at 297 × 210 mm. Six months fit on each memory page. The earliest memory from each month is shown first, with additional memories printed on extra sheets. Long fields marked “+ notes” also appear in full on A4 continuation sheets. Original sheet numbers stay consistent when printing individual pages. Only Us data is used. Private journals and balance ratings are excluded.

## Optional account setup

First and last names are defined separately in `people.js`. The existing storage IDs `Eliana` and `Elias Valor` are independent of the visible names. Keep those IDs unchanged in the database and album paths.

Existing installations keep the second member’s original database row, local storage key and album paths. The planner displays Elias and recognises existing task and goal owners, relationship answers and check-ins. Keep the same browser profile and local address to reach local entries. For older Supabase projects use the stored member name in the SQL checks below and leave existing identifiers unchanged. Never rerun setup.sql against a populated database.

For a new installation use a fresh Supabase project. Test with disposable accounts and sample records first. The SQL assumes an empty project without existing permissive policies. Follow the [Supabase key guide](https://supabase.com/docs/guides/getting-started/api-keys), [row security guide](https://supabase.com/docs/guides/database/postgres/row-level-security) and [storage policy guide](https://supabase.com/docs/guides/storage/security/access-control).

1. In Supabase Authentication enable email/password. Disable public sign-ups. In Users use Add user → Create new user twice, once per email. Each person should enter a unique password privately. Confirm both addresses through the admin flow after checking ownership. Record the two user UUIDs. The current app has password sign-in only. Account creation and recovery require the project administrator.
2. In SQL Editor paste setup.sql. Replace ELIANA_UUID and ELIAS_VALOR_UUID with the matching UUIDs, retaining the quotes. Run once. Verify both members, the three planners and the private albums bucket. Ensure the Data API is enabled for public.
3. Copy the Project URL and publishable key from Connect or project settings into an untracked .env.local in the project root.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

4. Restart Vite. With either variable present the app requires cloud configuration. Never put secret keys, service-role credentials, account passwords or database URLs in Vite variables. Browser builds expose VITE_ values.
5. Sign in using two separate browser profiles. Only the linked personal space and Us should appear. Refreshes occur on window focus and every 15 seconds while no editor is open. Each space uses one versioned JSON document. If a concurrent save fails, copy unsaved text before reloading and reapply it. There is no offline cloud queue. A failed save after upload can leave an unused private object. Review storage before deleting any unused files.
6. Run the isolation checks below before entering personal data. Use a separate fresh production project for real accounts or repeat the setup with those accounts on a clean project.

### Two-account acceptance checks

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

## Build and release

Run `npm run build` then `npm test` with cloud variables absent. The test launches an isolated Chrome profile against dist via Vite preview, creates temporary records, runs axe checks and writes screenshots and PDFs under ignored review/. Repeat on real phones and iPad Safari before release. Theme tokens are in style.css. The hero illustration is hills.svg. Moments.jsx and moments.css contain the welcome and dashboard interactions. PrintBook.jsx and paper.css define print and preview layouts. workbook.js shares the prompts between the editor and the paper sheets.

After explicit release approval, connect the reviewed Git branch to the intended Netlify site or merge into its configured production branch. Check the linked repository and branch before pushing. Use the repo root, npm run build and dist as configured in netlify.toml. Set the two public variables above in the intended Netlify build context. Rebuild after any variable change. Verify the login screen, account isolation and paper output on the approved build. No application server or Netlify functions are required.

