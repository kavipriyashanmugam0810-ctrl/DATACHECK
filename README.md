# DATACHECK — Data Quality Workspace

A static, browser-based data validation website. It can be hosted using GitHub Pages and does not require a backend server, Python, a local development environment, or API keys.

## Publish with GitHub Pages

1. Sign in to GitHub and create a repository named `DATACHECK`.
2. Open the repository and choose **Add file → Upload files**.
3. Upload these four files directly into the repository's main/root folder: `index.html`, `style.css`, `script.js`, and `README.md`.
4. Commit the uploaded files to the `main` branch.
5. Open **Settings → Pages**.
6. Under **Build and deployment**, select **Deploy from a branch**.
7. Select branch **main** and folder **/(root)**, then select **Save**.
8. Wait for GitHub Pages to publish. Open the website address displayed in the Pages section.

When replacing an earlier version, upload the new files with the same names and confirm that GitHub replaces the existing files before committing.

## Included features

- CSV and Excel `.xlsx` upload, including drag and drop.
- Excel worksheet selection.
- Preview of the first 10 records before validation.
- Whole-row duplicate detection.
- Duplicate-value checks for user-selected columns.
- Missing/blank cell detection.
- Common email, phone and date format checks based on column headings.
- Summary metrics and detailed findings.
- CSV and Excel validation report downloads.
- Day and dark themes, with the preference saved in the browser when storage is available.
- Responsive layout for desktop, tablet and mobile.
- File-size limit of 20 MB and worksheet limit of 100,000 records.

## Privacy and limitations

- Files are read and processed in the visitor's browser. DATACHECK does not upload them to a DATACHECK server.
- Excel reading and Excel report export use the SheetJS library from a public CDN. An internet connection is needed to load this library.
- CSV files can be read without the Excel library.
- This is a front-end demonstration, not an authenticated company records system. There is no login, role management, server-side audit log, or shared database.
- The format checks are heuristic. They do not confirm that an email address or phone number exists, or that a value complies with an organization's specific business rules.
- The optional AI/Claude feature is not included. Never place a private AI API key in browser JavaScript because website visitors can inspect it.

## Project files

- `index.html` — page structure and interface.
- `style.css` — layout, responsive styling and themes.
- `script.js` — file handling, preview, validation and report export.
- `README.md` — setup and usage guide.
