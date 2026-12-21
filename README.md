# Ritesh Kadam — Portfolio V2.0

A complete static multi-page portfolio built with HTML5, CSS3 and vanilla JavaScript. No framework, npm package, backend or build process is required to serve the frontend.

## Install and preview in VS Code

1. Extract the ZIP into a folder.
2. Copy your original **photo0.jpg, photo1.jpg, photo2.jpg, photo3.jpg, photo4.jpg, photo5.jpg, photo6.jpg and photo7.jpg** into the same folder as index.html. Exact lowercase filenames are important on GitHub Pages. These photographs were referenced in your original text attachment, but the actual JPEG files were not supplied.
3. Open that folder in VS Code.
4. Install the Live Server extension (or use Python, if installed: `python -m http.server 8000` in the folder and visit http://localhost:8000).
5. Right-click index.html and choose Open with Live Server. The code playground, search, preferences and navigation work without needing an online account. Some sharing features need HTTPS.

## Source file map

| File | What it does |
| --- | --- |
| index.html | Original homepage: profile, about, family, education, skills, hobbies, inspirations |
| gallery.html | Eight photo references and fullscreen viewer |
| contact.html | Contact details and online/email-draft form |
| follow.html | Original GitHub, Instagram and YouTube links |
| projects.html | Current portfolio and playground project cards |
| certificates.html | Certificate showcase, with an honest empty state |
| journey.html | Current learning progress and explicitly labelled future goals |
| resume.html | Student résumé preview and PDF download |
| playground.html | Three code editors, sandboxed preview, reset and exported HTML file |
| search.html | Local portfolio search |
| settings.html | Theme, accent, text size and reduced-motion settings |
| feedback.html | Rating and written suggestions |
| style.css | Shared styling, responsive grids, navigation, dark/light themes and animations |
| script.js | All interactive features |
| config.js | Form endpoints, recipient address and certificate entries |
| search-index.js | Local searchable entries (edit when adding significant content) |
| assets/ritesh-kadam-resume.pdf | Draft résumé based on supplied details |

## GitHub Pages publishing

Back up your original HTML first. Add/copy **all** the contents of this folder, including the assets folder and your eight photos, into the repository folder already used for GitHub Pages. Keep all .html pages at the same level. Commit and push. In your repository Settings → Pages, select the branch and folder you actually published (commonly main and /root), then open the published Pages URL after deployment. All internal paths are relative, so repository-based GitHub Pages works; you do not need a custom domain.

Before publishing, review personal contact details, family and photos. They are public when hosted on a public site. Use photographs you have permission to publish. Remove details you do not wish to make public.

## Make contact and feedback deliver real email

GitHub Pages only hosts static files. HTML/JavaScript by themselves do not send mail from a visitor's browser directly to your inbox.

The forms support Formspree via a configurable HTTPS endpoint using native fetch and FormData. Follow the form provider's official instructions:

1. Sign in to https://formspree.io/ and create a form for your portfolio.
2. Set the receiving email to your own email account and follow any verification or activation steps requested by the provider.
3. Copy the real form endpoint shown in your dashboard (not a made-up ID).
4. Open config.js and set contactEndpoint to the full endpoint, e.g. replace the text inside the quotes with the endpoint you received.
5. Either leave feedbackEndpoint empty to reuse the contact endpoint, or create a second form and put its endpoint there.
6. Save, commit, and test your published site. Submit a clearly labelled test message and check the Formspree dashboard, inbox and spam folder.
7. Confirm that the feedback rating is delivered as well. Check service plan limits and spam protection.

Do not include private API keys or passwords in a public JavaScript file. If the endpoint is missing, the interface explicitly opens a mailto draft instead; the visitor must send the email manually. A successful service response confirms acceptance by the service, not that a particular device received a notification. Phone notifications depend on your email app settings. No actual email was sent during development, and the endpoint is intentionally blank until you set it up.

Formspree documentation: https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax/

## Add a genuine certificate

Place the actual PDF or image in assets/ and add an entry to the certificates array in config.js:

```js
certificates: [
  { title: "Your real course certificate", issuer: "Actual issuer", date: "2026",
    file: "assets/your-certificate.pdf" }
]
```

The page reads this data and creates cards with DOM methods. No qualifications were fabricated. Update the résumé once you have more verified information.

## Learn the code in six stages

### 1. HTML document structure and links
Open index.html and gallery.html. Notice header, nav, main, section, article, footer and dialog. Semantic elements describe what content means. Relative links such as `gallery.html` navigate to another file; `index.html#skills` navigates to a particular section. Every page loads the same CSS and scripts. Try adding a new page with the same header and footer.

### 2. CSS architecture and responsive design
Read the design tokens at the top of style.css. Variables like `--accent` are reused everywhere. Switch the data-theme attribute to see the palette change. Learn display:grid for cards, display:flex for the header, and media queries for smaller screens. Try changing one design token and resizing the window in DevTools (F12).

### 3. DOM and events
Open script.js sections 1–5. getElementById selects an element; addEventListener reacts to a user action. The native dialog element provides a modal with focus containment. showModal() opens it, close() shuts it, and aria-expanded communicates state. CSS keyframes animate the drawer. Try adding a menu entry on every page and test Escape.

### 4. Data, state and searching
The browser stores theme/editor preferences using localStorage; sessionStorage is used for the one-time loader. JSON.stringify converts objects to saved text; JSON.parse restores them. The search uses an array from search-index.js, splits the query into words, matches entries with includes(), scores title matches, and uses createElement/textContent to render results safely. Add a search entry and test typing its topic.

### 5. Async forms and HTTP
Each form is validated by HTML attributes like required, maxlength and type=email. FormData captures the fields. async/await and fetch submit the data to a configured form service. Never replace actual error handling with an unconditional success message. Try a real endpoint only after creating your own form. Do not expose credentials.

### 6. Browser sandbox and project building
The playground builds a standalone HTML string from the three editors, assigns it to iframe.srcdoc, and runs the JavaScript in an iframe with sandbox="allow-scripts" but without allow-same-origin. A CSP limits network requests in the preview. It is for practice, not a secure environment for hostile code: infinite loops may freeze the browser and downloaded HTML runs outside the preview sandbox. Try changing the button's click listener and run the code, then download the result.

## Before publishing checklist

- [ ] All eight original photographs copied into the correct directory.
- [ ] All social links verified by you.
- [ ] Contact and feedback form endpoints configured, verified and tested.
- [ ] Resume facts reviewed; replace PDF when updated.
- [ ] Only earned certificates published.
- [ ] Check mobile view, keyboard navigation, search, share, and the playground.
- [ ] Ensure all new HTML, CSS, JS and assets are committed to GitHub.

## Intentional limitations

The source contains the photo filenames but not the actual images; copy them yourself. The résumé is a simple source-based student draft, not a verified employment record. Certificate data is empty until real certificates are supplied. The project page lists the portfolio and its coding playground, not fabricated external projects. Search is local to the static index, not internet search. Contact/feedback are ready for integration but online email delivery requires your real endpoint and provider-side activation. Preferences and editor drafts are stored in each visitor's browser, not synced across devices. The portfolio is a new copy; the existing source is untouched.
