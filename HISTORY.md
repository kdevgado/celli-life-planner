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

To inspect the history, run `git log --reverse --oneline f2d3e1a..HEAD`. Use `git show --stat 9f23a40` to see the files involved in the visible rename. See the [setup and printing guide](README.md) for local use and release instructions.
