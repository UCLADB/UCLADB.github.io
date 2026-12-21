# UCLA Dragon Boat — Non-Technical Webmaster Guide

You can update every piece of content on **ucladb.github.io** without writing any code!

## Option 1: Friendly Web Dashboard (Pages CMS — Recommended)
1. Go to **`https://ucladb.github.io/admin/`** (or directly to **[app.pagescms.org](https://app.pagescms.org)**) and sign in with GitHub (using the club `UCLADB` account or your own GitHub account added as a collaborator on `UCLADB/UCLADB.github.io`).
2. Select the **`UCLADB/UCLADB.github.io`** repository (`main` branch).
3. Use the left sidebar to edit **Recruitment**, **Current Cabinet**, **Gallery Albums**, **Sponsors**, **FAQ**, **Announcements**, **History**, **Race Results**, **Alumni**, or **Site Settings**.
4. Click **Save** — GitHub Actions automatically validates your edits and deploys the updated site in ~2 minutes!

## Option 2: Direct GitHub Browser Edit
All editable content lives in `src/content/*.yaml` and all images live in `src/assets/`.

### Common Yearly Updates
- **Open / Close Fall Recruitment:** Edit `src/content/recruitment.yaml`, switch `status: open` (or `closed`), update `interestFormUrl`, and upload the new tryout schedule image to `src/assets/recruitment/`.
- **Update Cabinet:** Upload new headshots into `src/assets/cabinet/` and update `src/content/cabinet.yaml` (list order = display order).
- **Add a Race Album:**
  1. Upload photos to `src/assets/gallery/<slug>/` (e.g. `src/assets/gallery/26cc/`). Use `.jpg`, `.jpeg`, `.png`, `.webp`, or `.avif` (avoid `.heic` or `.jfif`, and keep files under 15 MB).
  2. Add a 4-line entry (`slug`, `title`, `date`, optional `location`/`cover`) to `src/content/gallery.yaml`.
  3. All photos in the folder are automatically discovered, optimized, and displayed in the album lightbox!
- **Add Sponsors:** Upload each logo to `src/assets/sponsors/` and add `{ name, logo, url }` entries in `src/content/sponsors.yaml`.
- **Hide Optional Sections:** Leave `items: []` (Announcements), `seasons: []` (Race Results), `members: []` (Alumni), or `donationUrl: ""` (Donate button) empty—any empty section automatically hides from the website.
