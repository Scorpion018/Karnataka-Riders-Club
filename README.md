# Karnataka Riders Club website

A premium, animated, fully static website for the Karnataka Riders Club: rides, members, photos, goodies, partners, achievements, dark/light themes and full mobile support.

**Content is managed in a Google Sheet** (fed by your Google Forms) and the site is **hosted free on Cloudflare Pages**. There is no server and no database to pay for or maintain.

```
Google Form ─┐
             ├─> Google Sheet ──(GitHub Actions, hourly or "Publish now")──> build ──> Cloudflare Pages (free)
You edit ────┘
```

## How it works

1. Every tab in the Google Sheet is one part of the website (Members, Rides, Photos, Hero Slides, Settings, ...).
2. A GitHub Actions workflow (`.github/workflows/deploy-website.yml`) checks the sheet every hour. When something changed, it:
   - reads the sheet with a private Google service account (the sheet never has to be public),
   - validates every row (bad rows are skipped and listed in the build summary) and sanitizes rich text,
   - downloads Google Drive / Google Form images once and makes optimized versions,
   - writes the pages' data as static files and uploads the site to Cloudflare Pages.
3. Private data never leaves the build: phone numbers are published only when **Show Phone** is Yes, and hidden rows (**Published = No**) are not published at all.

## One-time setup (about 30 minutes)

**1. Put the project on GitHub.** A private repository is fine.

**2. Create the content sheet.**
- Create a blank Google Sheet, then choose *File > Import > Upload* and pick `sheet-template/KRC-Website-Content.xlsx`. Choose **Replace spreadsheet**.
- It contains every tab with the sample website content, dropdowns for Yes/No and status columns, a **README** tab and a **Column Guide** tab that explains every column.
- Don't have the `.xlsx` (it is a binary file, so it is missing if the project was copied as text)? The same template is kept as plain text in `sheet-template/tabs/` (one CSV per tab). Run `npm run template` and the `.xlsx` is created for you.

**3. Create a Google service account** (lets the build read the private sheet).
- Open [Google Cloud Console](https://console.cloud.google.com/) and create a project (free; no billing needed for these APIs).
- Enable **Google Sheets API** and **Google Drive API** under *APIs & Services > Library*.
- Under *IAM & Admin > Service Accounts*, create a service account, then *Keys > Add key > JSON*. A `.json` key file downloads. Keep it secret and never commit it.
- Share the Google Sheet with the service account's email (it ends in `iam.gserviceaccount.com`) as **Viewer**.
- If you use Google Forms with file uploads, also share the Form's upload folder in Google Drive with the same email (Viewer).

**4. Create the Cloudflare Pages project.**
- Sign up at [Cloudflare](https://dash.cloudflare.com/) (free).
- Go to *Workers & Pages > Create > Pages > Upload assets* and create a project, e.g. `krc-website`. You can upload any small folder the first time; the workflow replaces it.
- Create an API token: *My Profile > API Tokens > Create Token > Custom token*, with permission **Account > Cloudflare Pages > Edit**.
- Copy your **Account ID** (shown on the Workers & Pages overview page).

**5. Add the settings to GitHub** under *Settings > Secrets and variables > Actions*.

| Type | Name | Value |
| --- | --- | --- |
| Secret | `GOOGLE_SERVICE_ACCOUNT_JSON` | The whole contents of the service account `.json` file |
| Secret | `CLOUDFLARE_API_TOKEN` | The token from step 4 |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |
| Variable | `GOOGLE_SHEET_ID` | The sheet ID: the part of its URL between `/d/` and `/edit` |
| Variable | `CLOUDFLARE_PROJECT` | The Pages project name, e.g. `krc-website` |
| Variable | `SITE_URL` | The public address, e.g. `https://krc-website.pages.dev` (used in the sitemap and share previews) |
| Variable | `ADMIN_URL` | Optional. Where the site's "Admin" links go, e.g. the Google Sheet URL. Leave unset to hide them. |
| Variable | `CONTACT_PHONE`, `CONTACT_EMAIL`, `CONTACT_ADDRESS` | Optional public contact details |
| Variable | `CONTACT_WHATSAPP_URL` | Optional WhatsApp link used for contact and social links |
| Variable | `INSTAGRAM_HANDLE` | Optional Instagram handle or profile URL |
| Variable | `YOUTUBE_URL`, `FACEBOOK_URL` | Optional social profile URLs |

The same contact/social variables can be set in the local `.env` file. Non-empty environment values override the matching Settings tab values across the site; blanks fall back to the sheet. Scheduled builds detect changes to these variables and publish the update on the next check.

**6. Publish.** Open the *Actions* tab, choose **Deploy website** and press **Run workflow**. The site is live on `https://<project>.pages.dev` in about 2-3 minutes. A custom domain can be added in Cloudflare Pages (*Custom domains*); only the domain itself costs money.

**7. Optional: a "Publish now" button inside the sheet.** Follow the instructions at the top of `sheet-template/publish-button.gs`. It adds a **Website > Publish now** menu and can publish automatically after every Form submission.

## Editing content

- Each tab is one part of the site. Add a row to add an item, delete a row to remove it, drag rows to reorder (or use the **Order** column).
- **Published** / **Show** = No hides an item without deleting it (blank means Yes).
- *Settings*, *Homepage*, *Join Page* and *Rules* tabs: only change the **Value** column.
- Public phone, email, address and social links can be managed in `.env` (or GitHub Actions variables for deployment); non-empty values override the Settings tab.
- Long text (ride stories, achievements, rules, privacy and terms pages) uses simple formatting: blank line for a new paragraph, `## Heading`, `- bullet`, `**bold**`, `*italic*`, `[link text](https://...)`.
- Images: paste a Google Drive file link, a Google Form upload link, or any `https://` image link. Cells that accept several images take one link per line.

## Using Google Forms

1. Create a form (e.g. "Add a member") and link it to the content sheet (*Responses > Link to Sheets > Select existing spreadsheet*).
2. Delete the template tab it replaces (e.g. the sample **Members** tab), then rename the new *Form Responses* tab to that name (**Members**).
3. Give the questions the same titles as the columns: *Name*, *Photo*, *City*, *Motorcycle*, *Instagram*, *Phone*... Common variations such as *Full Name*, *Phone Number* or *Profile Photo* are recognized too. Extra columns like *Timestamp* are ignored.
4. You can add columns such as **Published**, **Featured** or **Show Phone** to the right of the form columns and fill them in yourself.

New form submissions are **published automatically** because blank *Published* means Yes. If the form is open to the public, check new rows and set *Published* to No for anything that should not appear. Google Forms file-upload questions require respondents to sign in to Google.

## Commands

Requires Node.js 24 or newer. Run `npm install` once.

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the content, then starts the website with live reload at http://localhost:5173 |
| `npm run build` | Builds the finished website into `dist/static` |
| `npm run preview` | Serves `dist/static` like Cloudflare Pages does, at http://localhost:4000 |
| `npm test` | Unit tests (Vitest, React Testing Library) |
| `npm run typecheck` | TypeScript checks |
| `npm run test:e2e` | Builds, then runs the browser tests (Playwright) |
| `npm run check` | Compares the live sheet with the deployed site (used by the hourly workflow) |
| `npm run template` | Creates `sheet-template/KRC-Website-Content.xlsx` from the text files in `sheet-template/tabs/` |
| `npm run template:export` | The other way round: writes the `.xlsx` back out as text files in `sheet-template/tabs/` |

By default a local build uses `sheet-template/KRC-Website-Content.xlsx`. To build from your real sheet, copy `.env.example` to `.env` and set `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_FILE`; or set `SHEET_FILE=my-copy.xlsx` to build from a downloaded copy of the sheet.

## GitHub Pages

The `Deploy to GitHub Pages` workflow publishes this repository to `https://scorpion018.github.io/Karnataka-Riders-Club/` on pushes to `main`, on request, after the sheet's **Publish now** event, and every three hours when the sheet changes.

1. In the repository, open **Settings > Pages** and select **GitHub Actions** as the build and deployment source.
2. Add the `GOOGLE_SHEET_ID` variable and `GOOGLE_SERVICE_ACCOUNT_JSON` secret described above if the site should use the live Google Sheet; otherwise the sample workbook is used.
3. Push to `main`, or run **Deploy to GitHub Pages** from the **Actions** tab.

The workflow installs dependencies from the public npm registry, builds with the `/Karnataka-Riders-Club/` base path, and includes a `404.html` fallback for direct visits to nested routes. The existing Cloudflare deployment remains separate and unchanged.

Playwright uses the locally installed Google Chrome. Set `PW_CHANNEL=msedge` for Edge, or run `npm run e2e:install` and set `PW_CHANNEL=chromium` to use Playwright's own browser.

## Checking a build

The summary of each workflow run (and the output of `npm run build`) lists how many items were published and every skipped row, with the tab, row number and reason.

## Free-tier limits

- Cloudflare Pages Free: unlimited visitors and bandwidth; a deployment can hold up to 20,000 files of at most 25 MB each. The build resizes photos, so this fits thousands of photos.
- GitHub Actions: unlimited for public repositories; 2,000 minutes a month for private ones. The hourly check uses roughly 750 minutes a month. To use less, change the `cron` line in the workflow to every 2 or 3 hours (`17 */3 * * *`).

## Project structure

```
client/              The website (React + Vite + TypeScript + Tailwind)
scripts/static/      Google Sheet -> website builder, preview server and its tests
sample-images/       Built-in sample photos used by the template content
sheet-template/      Google Sheet template (.xlsx, plus its plain-text copy in tabs/) and the optional "Publish now" Apps Script
e2e/                 Playwright browser tests
.github/workflows/   Automatic build and deployment
```

## Known limitations

- Content changes appear within the hour (or 2-3 minutes with *Publish now*), not instantly.
- There is no admin dashboard: rich text is simple formatting in a cell, and images are Drive links.
- If a Google Drive image is replaced with new content under the same file, visitors may see the old version for up to a week (browser cache). Upload it as a new file instead.
- The main JavaScript bundle is about 230 kB compressed.
