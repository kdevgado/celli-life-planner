# Our Life 2027 development history

The planner was developed on `prototype/our-life-2027`. The only commit on `main` at inspection was `f2d3e1a`, which contained an empty `start.py`. It remains untouched.

The earlier prototype was built in the working tree before any feature commits were made. The first seven commits below record that work retrospectively, grouped by feature. They use the actual commit times. The app becomes runnable once the entry point and dashboard are integrated in `b038268`.

## Initial build and reference work

| Step | Commit | Work recorded |
| --- | --- | --- |
| 1 | `0762fe1` | Inspected Git, dependencies and hosting. The public site returned Netlify’s missing-page screen. Created the prototype branch, selected React and Vite, pinned dependencies, configured the static build and excluded credentials, generated output and review files. |
| 2 | `d94480d` | Added local IndexedDB records and compressed photo storage. Prepared Supabase authentication, version checks, membership restrictions and private album policies. |
| 3 | `cf4526e` | Replaced the first five-page print layout with the workbook based on the supplied HTML and landscape PDF. Measured the 13 reference pages, matched their A4 proportions, added section selection and blank copies, fixed missing lines and labelled individual sheets. Added continuation pages for long entries and extra memories. |
| 4 | `ca11fcd` | Added the sunrise, animated crest, skip, replay and reduced-motion support. Linked waves, checkmarks, petals and memory cards to their data. Added date ideas and weekly connection prompts. |
| 5 | `b038268` | Integrated personal and shared navigation, task capture, calendars, time blocks, focus sessions, goals, habits, journals, master plan, check-ins and photo selection with the dashboard and print view. Fixed the landscape asset path and accessible calendar labels. |
| 6 | `797d821` | Added isolated Chrome workflows, accessibility scans, responsive screenshots, PDF page and size checks, blank and populated exports, journal exclusion tests and a long-entry case. Reviewed rendered output and checked extracted PDF text. |
| 7 | `f077b24` | Documented local operation, demo limitations, account setup, print settings, two-account acceptance checks and the release process. |

## Elias Valor update

| Step | Commit | Work recorded |
| --- | --- | --- |
| 8 | `163df41` | Identified where the previous name was also a storage key. Preserved the existing local record, cloud member mapping and photo prefix. Translated only known ownership and worksheet fields on read. Free text, personal notes and captions stay as written. |
| 9 | `9f23a40` | Changed the personal space, greeting, welcome, initials, owners, shared exercises, monthly actions and paper templates to Elias Valor. Updated the new-project SQL and account guide. Adjusted the narrow phone layout. Added browser checks for a new profile and one populated in the earlier format. |
| 10 | `f17af80` | Added this record and linked it from the setup guide. |

## First names and surnames

11. In `78d0403`, recorded Eliana Grace and Elias Valor as separate first and last names. The welcome, personal spaces, owner labels and reflection prompts now use Eliana and Elias. The switcher and sheet headers use EG and EV. The cover and footers include both full names. Existing account IDs, storage paths and answer keys remain unchanged.
12. Updated the setup guide and checked the profile correction with `npm run build` and `npm test`. Verified that the legacy check-in answers still appeared, reviewed the mobile welcome and cover, and confirmed both full names on all 36 pages from the seven PDF exports.

## Verification

1. Ran `npm run build` and `npm test` against the local demo. Chrome exercised creating and editing records, photo uploads, closing and reopening the planner, dashboard motion, the print dialog entry point and reduced motion. Automated accessibility checks reported no violations in the scanned views.
2. Verified that a previously saved partner record could still display an old photo, save a hydration change, reload and show the original journal wording. Checked owner selection and restored shared answers in the workbook. The tests use temporary profiles and sample entries.
3. Reviewed the narrow phone dashboard, mobile welcome and print cover. Generated seven PDF files containing 36 A4 landscape pages in total. Independently checked the PDF text and dimensions with PDFium. The blank and populated workbooks each had 13 pages, Memories had two, the overflow case had five and three individual exports each had one. Every page showed Elias Valor. Private test entries were absent.
4. Kept generated screenshots and PDFs in the ignored `review/` folder. The prototype checks ran locally before release approval. Testing on a physical printer and verification with two live Supabase accounts remain outstanding.

## First production release

13. After approval, rebuilt and tested `f228176`. Confirmed the existing Netlify project pointed to this repository and its last published commit was `f2d3e1a` on `main`. The Netlify CLI was signed out, so the release used the site's GitHub integration. Netlify runs `npm run build` and publishes `dist`. The reviewed build uses browser-local storage. It contains no saved planner entries. Keep sensitive data out of the demo until separate accounts have been configured and verified.
14. Fast-forwarded `main` to `23f3386`. Netlify published production deploy `6b3437c5cf4fed6cbb3b65d3`. The same site ID now serves [celli-life-planner.netlify.app](https://celli-life-planner.netlify.app/). The initial generated URL returned 404. Chrome verified HTTP 200 on the current URL, the local demo notice, all three spaces, 13 print sheets and a 390-pixel phone layout without browser errors.

## Personal dashboards and phone integration

15. Started `feature/personal-dashboards` from the clean `4d1ee95` production history. Retained the React, Vite and Netlify setup, personal account IDs, existing album paths and Us workbook. Confirmed that Eliana uses iPhone and Elias uses Android. Vision imports are limited to each person's own collection. The built-in to-do list is the sync source.
16. `90a2b14` added the Capacitor shell generator, step privacy page and read-only daily total query. Generated the Android project on Windows. The iOS toolchain encountered a Windows symlink restriction. Prepared the HealthKit entitlement and usage description locally for a later Mac build.
17. `12911e1` added IndexedDB version checks, tab updates, active-space subscriptions and publication setup. `f626ffe` added local SQL tests and corrected the publication delimiter caught by executing the setup. Confirmed the migration works twice and simulated personal, partner, shared, unlinked and anonymous access against disposable PostgreSQL.
18. `3a16bed` added matching 297 × 210 mm personal sheets with a separate opt-in journal. Kept the shared template and continuation rules. `9945bb0` added the personal palettes, sunrise header, city search, live weather card, progress rings, task status, steps and mood check-ins. Removed hydration from the interface and habit calculations while retaining older stored entries. Added automatic Vision collages, bulk imports and personal printing.
19. `76c9828` extended Chrome and axe checks and added a separate simulated phone test. Checked responsive views from 320 to 1440 px, reduced motion, two live browser tabs, weather changes and retry, manual steps, notes, photo import and failure, legacy data and exports. Fixed a duplicated accessible caption and improved tablet spacing. Confirmed real Sydney conditions in Chrome separately from the deterministic tests.
20. Ran the production build, Android Capacitor sync, iOS preparation checks, `npm run test:policies`, `npm run test:phone` and `npm test`. Verified the generated Android app manifest requests internet and health step reads and excludes the other plugin health permissions. Verified iOS Info.plist and both signing configurations reference the step description and entitlement as applicable.
21. Verified 11 PDF outputs with PDFium, including six Elias sheets, seven Eliana sheets for a seven-photo import, a private journal, blank copies, shared sections and long text. Saved separate clean blank PDFs in `review/printables/` and a five-file archive at `review/Our-Life-2027-A4.zip`. Generated artifacts stay local.
22. Updated [the setup guide](README.md) with account, phone, weather, task sync and printing instructions. This branch is a local review build. No new live release was made. Two real Supabase accounts, device builds, health permission checks and a physical printer are still outstanding. The simulated clients and temporary database check app logic only.

## Personal dashboard release

23. Received approval to deploy the dashboard updates. Confirmed the existing [Netlify production site](https://celli-life-planner.netlify.app/) was serving `4d1ee95` from this repository's `main` branch. The previous production deploy ID was `6b3438347fd359c7b6c6390e`. The reviewed branch through `31c94d5` was seven commits ahead with no competing remote changes.
24. Release through the linked GitHub branch using the existing Node 24 build and `dist` publish directory. This release retains the browser-local demo and does not change Supabase settings or install native phone apps. Generated PDFs, local planner data, mobile projects and signing material are outside the published build. For verification, match the production commit to `main`, open both themes and Us, and check the individual and shared A4 exports on the live origin.

25. Netlify published `c052b43` as production deploy `6b34768817e76435f5f59851`. Verified the deployed commit, HTTP 200, demo notice, coloured dashboards, weather, Vision import control, mood and step cards in Chrome. Each individual planner exported six base A4 sheets and Us exported thirteen. Checked narrow layouts down to 320 pixels.

## Account setup and customizable Overview

26. Started `feature/accounts-overview` at `c052b43`. Confirmed the live release was using the local demo. No authenticated Supabase connection or signed-in Netlify CLI was present. Checked the published region list and Management API. The setup prefers Melbourne if offered and otherwise checks Sydney. It requires a verified Free organisation.
27. `e9cb1d7` added the Overview editor. Tested reordering with a pointer and keyboard, touch controls, hiding blocks, weather placement, persistence across reloads, independent layouts and cancelling or resetting changes. Existing planner entries stay in place when a block is hidden.
28. `ec90f78` added invite activation and a responsive sign-in screen. The app keeps the setup session separate until the user has set their password. The two intended email addresses were prepared in a local Git-ignored file. Checked that the local web server denies access to that file and that the browser build contains neither address.
29. `bab179e` added the terminal setup command, region and billing checks, disposable account tests and a simulated setup test. A failed privacy check blocks the personal account links. The command does not publish to Netlify. The operator must authorise Supabase before a cloud project, accounts or setup codes can be created.
30. Rebuilt the app and refreshed the Android shell. Checked iOS preparation, simulated first sign-in and phone readings, local PostgreSQL policies, the setup and layout tests, the full Chrome suite and eleven PDF outputs. Local checks passed. At this point live account creation, real device permissions, cloud sync and release of the new branch are pending.

## Drag controls, optional blocks and daily reflections

31. `e6b5fb0` added drag handles and live previews to Customize. Tested a mouse, simulated touch gestures, keyboard input, cancelling a drag and reduced motion. Generated three short pop effects with Sound and trimmed them into one local WAV. Confirmed Chrome decodes and plays the cues and remembers mute after reloading.
32. `0f47cf7` added Choose blocks, Show all and Hide all. Verified a completely empty layout can be saved and restored, including the previous order and personal weather position.
33. `dc8d587` added five gratitude lines and five “I am” affirmations per day in each of Eliana, Elias and Us. Checked editing, clearing a single line, cancelling, switching dates, progress counts, hiding the cards and recovering saved entries. Adjusted accessible names after testing with axe.
34. `b7f509a` checked that another tab receives the saved entry, shared printouts exclude personal text and the simulated signed-in clients write each list to its intended space.
35. `4d40c94` adjusted small layouts after reviewing a two-card dashboard. One card is centred, two standard cards share the row, and narrow screens stack them. Checked a shared Overview with just the two new cards at 1320, 820 and 390 pixels.
36. Rebuilt the production files, refreshed Android and checked iOS project preparation. The setup simulation, local database policy checks, layout and phone tests, Chrome suite and eleven A4 landscape PDF checks passed. Verified the local preview has ten choices in each personal space including weather and nine in Us. No live project, real phone connection or Netlify deployment was made in this update.

## Approved Overview release

37. Received approval to publish the changes through `0ee40cc`. Verified that [the production site](https://celli-life-planner.netlify.app/) was serving GitHub `main` at `c052b43` in Netlify deploy `6b34768817e76435f5f59851`. The reviewed branch was ten commits ahead with no competing changes. Saved a test task on the previous version in an isolated browser profile for the upgrade check.
38. Built with Node 24. Checked the tracked files and build output for the two personal addresses and checked the build for setup secrets and test data. Reran the browser, layout, simulated sign-in, setup and local policy tests and checked eleven A4 landscape PDF outputs.
39. Published `3c428fa` through the existing GitHub integration using `main` and `dist`. Confirmed Netlify deploy `6b356e714b4f13699f31008f` matched the tested build. An isolated Chrome profile retained the previous version’s task. Checked saving and restoring blocks, both daily lists, sound playback and mute, and screen widths from 320 to 1440 pixels.
40. Found a floating hosting widget over the first printed sheet and the lower edge of the last phone card. Scoped print output to the planner and reserved scrolling space on narrow screens. Added a browser test with a fixed frame. Verified the adjustment against the hosted page in an isolated Chrome session, including all 25 base sheets across Eliana, Elias and Us. The widget remains visible on screen.

### Review together

- On your own phones, try holding and dragging a card, showing and hiding blocks, and switching sounds off. Choose the layout you each prefer and agree on the layout for Us.
- Use sample entries to check which reflections belong in Us. In this demo, everyone using the same browser profile can open all three spaces. Other devices have separate demo data.
- Print one A4 landscape sheet at actual size to check the margins on your printer.
- Before using real personal data, complete the [private account setup](README.md#set-up-a-new-free-supabase-project) and verify access from both accounts. The signed phone apps need separate permission checks for Apple Health and Health Connect.

## Goal checklists and interactive Overview

41. Started `feature/goals-and-scenes` from the published `518fc75`. Reviewed the goal screenshot and the supplied recording for examples of dated steps, scene choices and habit interactions. Kept existing planner records and used original illustrations.
42. `3ba7701` added coloured goal cards to Goals and Overview in all three spaces. Each card has a progress bar, editable checklist, optional step dates and a quick way to add another step. Verified personal and shared changes, completion filters and printed dates.
43. `eabfbfc` added Koi pond, Flower meadow, Still lake and Snow village with day and night lighting. Connected markers to personal habits and shared weekly moments. Checked keyboard use, reduced motion, pausing, saving and switching spaces at widths from 320 to 1440 pixels.
44. `1310cb0` connected the focus animation to elapsed time, added weekly habit totals and refined feedback for completing tasks. Used a browser clock to check pausing, resuming, completing and restarting a focus session.
45. Prepared the Android and iOS projects. Ran the browser, accessibility, layout, scene, goal, simulated phone, setup and local policy tests. All eleven A4 landscape PDF checks passed. Recorded a 22-second local walkthrough using sample data at `review/Our-Life-2027-Walkthrough.mp4`. The recording stays outside Git.
46. `b7e791f` added an upgrade test with an older personal layout and goal. Verified that adding My goals preserved card order and hidden blocks, and that dating a completed step preserved its checkmark and quarterly milestone.
47. Updated the [planner guide](README.md#goal-cards) with the controls, files and test commands. Left the changes on the local branch for review. The production site, hosted accounts and physical phones were unchanged.

## Habit sounds, personal habits and Vision collages

48. Started from `87b6a49` on the local review branch. Found that the weekly grid, scene and printout all used three fixed habit names. Reviewed the supplied photo for ideas about overlapping photographs, cut paper letters and handwritten wishes.
49. `bbad8c5` added three short effects recorded with Sound, trimmed into a local WAV. Checking, undoing and finishing a set each have a distinct sound. Confirmed the browser starts the corresponding sound after successful taps, clicks and keyboard actions in the personal and shared spaces. No extra toggle was added.
50. `90b5251` made personal habits editable from the daily habit count and the weekly card. Tested changing a name and icon, reordering, duplicate names, adding, archiving and restoring. Verified that old checkmarks stay with the right habit, that Eliana and Elias keep separate habits and that seven habits fit on two landscape wellness sheets.
51. `d9839fc` added an automatic scrapbook to personal Vision. It uses the planner’s existing photos, written wishes and personal motto. Added rearranging, photo framing and a separate A4 Vision collage export. Kept the gallery and existing write-in sheets.
52. `354ff46` checked a bulk import, saved arrangements, gallery order, photo changes, failed imports and a twelve-entry collage across two printed pages. Reviewed layouts for one through ten entries on screens 320, 390 and 1300 pixels wide. Checked the printed captions, A4 dimensions and absence of private journal and task text.
53. Rebuilt and prepared both mobile projects. The Chrome, accessibility, scene, goal, layout, simulated phone, local policy and setup tests passed. Checked twelve PDF exports including the new collage. The review walkthrough at `review/Habits-and-Vision.mp4` uses isolated sample data and local sample pictures. Verified all four recorded taps against the audio. Review files stay outside Git. No live deployment, cloud changes or real phone tests were performed.

## Approved Netlify release of goals, scenes and collages

54. Eliana approved deployment of the changes through `8bd02b7`. Confirmed that [the production planner](https://celli-life-planner.netlify.app/) served GitHub `main` at `518fc75` in Netlify deploy `6b356f385266880c09ef0354`. Fetched the remote and found ten reviewed commits with no competing changes. Saved a task and a habit on the previous release in an isolated local demo for the upgrade check.
55. Rebuilt on Node 24 and confirmed that the production HTML and asset names matched the tested build. Verified the habit recording and checked the tracked files and output for private addresses, setup secrets and sample records. The release uses the existing GitHub connection and Netlify build settings. This is still the local demo. Each browser profile has its own data and can access all three planners.
56. Release checks cover the published commit, unchanged local entries, scene and grid sounds, habit editing, dated goal steps, a personal photo collage and the A4 export. Check both narrow and desktop layouts and keep the shared sheets free of personal entries.

## Supabase setup recovery

57. The free Sydney project reached the `checking` stage, then the shared Realtime test timed out. The original setup wrote a test update as soon as the channel joined. On a newly created project, the database listener can still be starting at that point.
58. `f09a5cc` requests subscription readiness before the first test write. If a notification is missed, the script checks a fresh update on the same connection. Each direction must receive the matching shared version before real accounts are linked. Kept the saved project and existing access policies.
59. `b1048e5` added tests using the installed Supabase client with local network responses. The setup recovery and policy tests passed, including missed and unrelated notifications, channel rejection, timeout, retry and cleanup. Cloud activation requires a successful run against the saved project with the token entered privately in VS Code.

60. The resumed Sydney setup passed the private planner, album and two-way Realtime checks with disposable accounts. It linked both real memberships and saved the public settings locally. Verified that email sign-in is enabled, signups and anonymous access are disabled, and the local sign-in form fits screens from 320 to 1366 pixels. The production site is still the browser demo.
61. Added a privacy reminder and tested invitation renewal locally for two pending members, one pending member and two confirmed members. The tests preserve each account’s membership. Each owner completes activation privately with their newest code. Physical phone readings remain unverified.

## Member registration and separate couples

62. Created `feature/member-planners` from `a16c7b7` so the existing Supabase setup and production branch stayed intact. The requested registration flow gives each verified account its own planner and creates a separate Us space on acceptance.
63. `6e25c76` added a repeatable migration with separate membership, server-checked invitations, planner access and private album policies. Used disposable PostgreSQL to test the original accounts, two additional pairs, an unconfirmed address, anonymous access, wrong recipients, cancellations, declines, expiry and repeated migration.
64. `d2754f5` added email and password registration with a first name, optional family name and two personal themes. Kept the original activation path at `/#setup` for prior invitations. Verified the existing mobile flows under simulation.
65. `872452e` added the in-app partner invitation, manual link sharing, cancellation, acceptance and decline. The UI maps the database rows into personal and shared views, including printed worksheets and photos. Fixed a page-numbering conflict caught by the A4 preview tests.
66. `0e2540c` tested two browser sessions against the new PostgreSQL functions with local Auth and transport responses. The sessions created private tasks, joined a new pair, assigned a goal and checked both printed plans. Demo tests now use isolated builds even on a configured machine.
67. `83e71e8` added private password links for account holders. Tested simulated confirmation and recovery callbacks in the installed Supabase client. A password change returns to the same planner.
68. `a4b9163` added `npm run setup:registration` to build an offline owner guide. Verified that the copy action matches the migration, the page fits a phone and no app key or personal address was included.
69. `ff1f7bd` distinguished identical partner names in shared ownership and monthly prompts. Tested the disabled-signup message, saved answers and ownership after reload in both browsers.
70. Updated the setup, privacy and release instructions. The production build, main browser suite, layout, scenes, goals, original policy tests, setup recovery, member registration and simulated phone tests passed. Checked the configured local sign-up page at widths of 320, 820 and 1366 pixels. No production push, live migration, outbound email or hosted registration test was performed. Real inbox confirmation, recovery, multi-pair isolation and Realtime checks are still required for the hosted configuration.

## Approved Netlify release of member planners

71. Eliana approved the registration release through `a295de8`. Verified that production deploy `6b35ba5424ffac1659bd39a1` on [celli-life-planner.netlify.app](https://celli-life-planner.netlify.app/) matched the GitHub production branch at `bc2201b`. Fetched `main` and confirmed a clean fast-forward with 12 reviewed commits. Supabase reported email signup enabled, confirmation required and anonymous sign-in disabled. A request for zero rows from the member account table without a signed-in user was denied.
72. Configured the Netlify production context with the two public browser settings for the linked Supabase project. A production build without local environment files matched the reviewed bundle. Verified tracked files and release assets for private values. Re-ran the member, original access policy and simulated phone tests. No signup, recovery email, real account change or database migration was performed by the release checks. Existing demo data stays in the original browser.

73. Fast-forwarded and pushed `main` to `01e8302`. Netlify production deploy `6b37049b0626813f05bc53db` matched the reviewed build and public settings. Checked the live sign-in, registration and recovery screens at 320, 390, 820 and 1440 pixels. The registration accessibility scan reported no violations. No forms were submitted. The hosted badge overlapped the privacy reminder at small widths, so the existing mobile clearance rule now covers the account screen too.

74. Confirmed production deploy `6b37052b046304d0163d037f` served `d0cd776` and used the linked public settings. The badge cleared all three account screens at 320, 390 and 430 pixels. Login, registration and recovery navigation also passed at 820 and 1440 pixels.

## Account email design

75. Started `feature/planner-emails` from the deployed branch. `8f2bfcb` prepared the sender name Our Life Planner, new subject lines, and blush and teal emails with one private confirmation link each. Generated the offline preview, direct dashboard links and copy buttons.
76. `c8a3f15` added an optional terminal command to back up and apply just those five presentation fields. Browser tests verified the preview, the copied templates, action links, layout and accessibility. Simulated management requests checked field scope, idempotence, project matching and error handling. Original setup tests also passed.
77. Documented dashboard and terminal activation. The existing sender address and SMTP credentials stay in place. The local setup check matched the linked project. No live Supabase configuration update, external email or Netlify deployment was performed for this design change.

## Vision board PDF and approved Netlify update

78. Eliana requested a matching print layout and immediate deployment. Confirmed the production site still served `d0cd776` and created `fix/vision-pdf` after the email setup work. The full planner previously substituted six-photo worksheets and the separate collage used a different aspect ratio.
79. `462ebff` uses one scaled landscape design in the editor, print preview and exported planner. Added Print board and phone zoom, kept the separate worksheet option and excluded other personal sections when printing directly from Vision.
80. `6569efd` checked layout geometry in both modes with 11 generated images and one written wish. Rendered the A4 PDFs with Poppler and compared both spreads across direct print, standalone export and the full personal planner. Corrected the gallery icon gap and mobile print margins. Browser, account isolation and PDF tests passed. A clean production build matched the local bundle. The release does not apply the local email templates or change Supabase accounts.

To inspect the history, run `git log --reverse --oneline f2d3e1a..HEAD`. Use `git show --stat 9f23a40` to see the files involved in the visible rename. See the [setup and printing guide](README.md) for local use and release instructions.
