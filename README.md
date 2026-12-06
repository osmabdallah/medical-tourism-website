# Medical Tourism website

Concept website for a medical tourism service in Egypt: treatment plus hotel, airport pickup and tours, booked as one package.

Live at https://osmabdallah.github.io/medical-tourism-website/

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves it straight from the `main` branch.

| Page | File |
| --- | --- |
| Homepage | `index.html` |
| Packages | `packages.html` |
| Doctors and clinics | `clinics.html` |
| How it works | `how-it-works.html` |
| Book now / Customize | `book.html` (`?package=luxury&customize=1`) |

Clinic names, ratings and prices are placeholders.

## Getting quote requests by email

The booking form does not send anywhere yet. To have every request emailed to you, create a form on a service such as Formspree, then paste its link into `FORM_ENDPOINT` at the top of `assets/book.js`.
