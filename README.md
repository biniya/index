# Biniyam Lemma: portfolio

A one-page portfolio in a Swiss "index" style: five big lines (About, Experience, Projects, Skills, Contact) beside a line drawing that draws itself for each one.

Plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All the content: every role, project, skill and link |
| `style.css` | Layout, colours and the phone/tablet breakpoints (380, 520 and 860 px) |
| `main.js` | The line drawings, opening and closing sections, and the copy-email button |
| `favicon.svg` | The browser-tab icon |

## Edit the content

Everything a visitor reads is in `index.html`. Each section is an `<li class="item">` with an `id` (`about`, `experience`, `projects`, `skills`, `contact`), so links like `/#projects` open that section directly.

To see changes, open `index.html` in a browser.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com, choose **Add New → Project** and import the repository.
3. Leave **Framework Preset** on **Other**, with no build command and no output directory, then click **Deploy**.

Every push to `main` then redeploys the site.
