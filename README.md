# indrajitkalita.com

A bilingual (English / অসমীয়া) portfolio with light and dark themes. Every piece of text lives in plain text files in the `content/` folder. You never need to edit HTML, CSS or JavaScript to update the site.

---

## 1. Which file controls what

| What you want to change | File |
|---|---|
| Name, job title, department, email, office address, CV link, profile links | `content/site.json` |
| "About" text on the home page | `content/en/about.md` and `content/as/about.md` |
| Full biography page | `content/en/bio.md` and `content/as/bio.md` |
| "What I work on" (keywords and three research areas) | `content/interests.json` |
| News | `content/news.json` |
| Experience timeline | `content/experience.json` |
| Education | `content/education.json` |
| Honours and service | `content/honours.json` |
| Research projects (home page shows those with `"featured": true`) | `content/projects.json` |
| Publications (home page shows those with `"selected": true`) | `content/publications.json` |
| Datasets and software | `content/datasets.json` |
| Articles | `content/writing.json` |
| "Beyond research" text and photo, short bio for talks | `content/beyond.json` |
| Menu and button labels | `content/ui/en.json` and `content/ui/as.json` |
| Colours and fonts | top of `assets/css/style.css` |

Photos go in `assets/img/`, PDFs and slides in `docs/`.

---

## 2. How the two languages work

**Long texts** (About, Biography) have one Markdown file per language: `content/en/` and `content/as/`. If an Assamese file is missing, the English one is shown.

**Short texts inside the JSON files** can be written in two ways:

```json
"title": "H2OforAll"
```
The same text is used in both languages. Use this for names, journals and technical terms.

```json
"title": { "en": "Rainfall forecasting for Ghana", "as": "ঘানাৰ বৰষুণৰ পূৰ্বানুমান" }
```
Separate English and Assamese text. If you leave out `"as"`, English is shown.

**Kept in English on purpose:** publications (titles, authors, journals, page numbers), dataset descriptions, degree and university names, award names, tags and keywords. These have to match the published record or are standard technical terms.

**Kept in English inside Assamese text:** technical terms that have no natural Assamese word (deep learning, Bayesian, remote sensing, domain adaptation and so on) and job titles such as Postdoctoral Researcher. If you remove the `"as"` part of any text, the English is shown.

**Addresses:** English pages are at the site root (`indrajitkalita.com/publications.html`) and Assamese pages are in the `as/` folder (`indrajitkalita.com/as/publications.html`). Old `?lang=as` links forward to the right Assamese page.

---

## 3. Common tasks

**Add a publication:** copy one block in `content/publications.json`, paste it at the top of `items` and change the fields.
```json
{
  "type": "journal", "year": 2027, "selected": true,
  "authors": "Kalita, I., Someone, A., & Atchadé, Y.",
  "title": "Paper title in sentence case",
  "venue": "Journal name", "details": "12(3), 1–20",
  "links": [ { "type": "paper", "url": "https://doi.org/..." }, { "type": "code", "url": "https://github.com/..." } ]
}
```
`type` can be `journal`, `conference`, `chapter` or `preprint`. Optional `"status"`: `accepted`, `underReview` or `preprint`. Link types: `paper`, `pdf`, `code`, `project`, `slides`, `dataset`, `thesis`. Your name is underlined automatically; the names that get underlined are listed in `"highlight"` at the top of the file.

**Add news:** add an item at the top of `content/news.json`. Keep four to six items.

**Replace the CV:** put the new PDF in `docs/` with the name `Indrajit_Kalita.pdf`, or change `"cv"` in `site.json`.

**Change the photo:** replace `assets/img/portrait.jpg`. A portrait about 900 × 1000 px works best.

Check JSON files after editing: a missing comma or quote stops that section loading. Paste the file into https://jsonlint.com if something disappears.

---

## 4. Publishing on GitHub Pages

1. Replace the files in your `indrakalita.github.io` repository with the contents of this folder (keep `CNAME`, which points the site at indrajitkalita.com). Include the hidden `.github` folder and `.nojekyll` file.
2. Commit and push. GitHub publishes the update within a minute or two.

Old addresses (`projects.html`, `full_bio.html`, `blog.html`) forward to the new pages, so existing links keep working.

**Previewing on your computer:** run `python3 -m http.server` in this folder and open http://localhost:8000.

---

## 5. Search engines (Google)

- **Every page already contains its full text** in the HTML, in both languages, so Google can read it without running JavaScript. Each page also has its own title, description, canonical address and links between the English and Assamese versions (`hreflang`). The home page describes you to Google as a person (name, job, university, profile links).
- **When you edit a file in `content/` and push,** the GitHub Action in `.github/workflows/build.yml` runs `tools/build.py` and saves the updated pages (about 2 minutes). Visitors always see your latest text straight away; the Action keeps the copy that Google reads up to date. You can follow it under the repository's **Actions** tab.
- **Recommended once:** add the site to [Google Search Console](https://search.google.com/search-console), verify it, and submit `https://indrajitkalita.com/sitemap.xml`.

---

## 6. Design notes

- Fonts are stored in the site (no Google Fonts): Literata and Public Sans for English, Noto Serif Bengali and Noto Sans Bengali for Assamese, including ৰ and ৱ.
- The dotted pattern at the top of each page is a stylised rainfall map, with the tropical rainbelt traced in red, the same red as the ITCZ line in the seasonal forecast figures.
- Light and dark themes follow the visitor's device setting until they choose one with the button in the header.
