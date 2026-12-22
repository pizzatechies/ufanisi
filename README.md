# Ufanisi Beauty College: website proposal

A pitch demo. The college has not commissioned or approved it.

- **See it:** open `site/index.html` in a browser.
- **Change facts:** edit `site/details.js`. `null` shows as "To be confirmed".
- **Run the tests:** `node --test` (needs Node 22 and Playwright).
- **Redraw the picture:** `node tools/make-braids.js`.

## If the college says yes

1. Confirm the address and phone numbers with them, and which number gets WhatsApp enquiries.
2. Fill in `site/details.js` and add photos of real student work to `gallery`.
3. Set `demo: false` in `site/details.js`, and delete the `robots` line and the
   `data-demo-only` banner line in `site/index.html`, and give it a real `<title>`.
4. Run the tests. One fails if the `robots` line and the demo setting disagree.
   Then upload the `site` folder to any static host.

Fonts: Bowlby One and Alegreya Sans, under the licences in `site/fonts/`.

## Hosting

GitHub Pages publishes this branch at https://pizzatechies.github.io/ufanisi/ after every push.
The root `index.html` forwards visitors to `site/`. If the site goes live for real,
delete its `robots` line too, or host the `site` folder by itself.
