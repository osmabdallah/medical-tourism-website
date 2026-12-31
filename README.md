# CareAbroad website

Concept website for a medical tourism service in Egypt: treatment plus hotel, airport pickup and tours, booked as one package.

Live at https://care-abroad.com/

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves it straight from the `main` branch. The `CNAME` file tells GitHub Pages to use the care-abroad.com domain; the old github.io address redirects there.

| Page | File |
| --- | --- |
| Homepage | `index.html` |
| Packages | `packages.html` |
| Price comparison | `price-comparison.html` |
| How it works | `how-it-works.html` |
| Free 15-minute call | `call.html` (the times come from the staff app: Settings > Free call times) |
| Book now / Customize | `book.html` (`?package=luxury&customize=1`) |

`404.html` is what visitors see for an address that doesn't exist. Its links start with `/`, because it can show at any address.

`clinics.html` only sends old links to the homepage. The Doctors and clinics page comes back once the first partner clinics have signed.

## Getting quote requests by email

The booking form does not send anywhere yet. To have every request emailed to you, create a form on a service such as Formspree, then paste its link into `FORM_ENDPOINT` at the top of `assets/book.js`.

## Search engines and social previews

- Every public page has its own title, description, canonical link and social preview tags. The preview picture is `assets/social-preview-2.jpg` (1200 x 630) and the logo for Google is `assets/logo.png`.
- `index.html` describes the business for Google (structured data: dental and skin care in Cairo, the treatments, languages). `how-it-works.html` marks up its questions as an FAQ.
- `sitemap.xml` lists the public pages. Log in and My trips are kept out of search results.
- `robots.txt` is read from the top of the domain (https://care-abroad.com/robots.txt). Also submit `sitemap.xml` in Google Search Console.

### Changing the website address

The full address appears in the page tags, `sitemap.xml` and `robots.txt`. It is stored once in `site-address.txt`. When the name or domain changes, run this from the top folder, update `CNAME`, and commit the result:

    sh tools/change-site-address.sh https://www.new-domain.com/

## Visitor statistics

`assets/analytics.js` counts page views without cookies, plus two events: **Book now click** (every Book now or Customize button, with the page and package) and **Booking request sent** (package, and whether it was customized). It never sends names, emails or treatments. It is off until `analyticsProvider` and `analyticsSiteId` are filled in `assets/config.js`. Log in and My trips are never counted.

## Making browsers fetch changed files

Every page loads its CSS and JavaScript with `?v=<date>` on the end (for example `assets/home.js?v=20261221`). GitHub Pages lets browsers keep files for 10 minutes, so after changing a file in `assets/`, change that date on every page (search and replace `?v=20261221`). Otherwise visitors can get the new page with the old script for a few minutes.
