SUMMERVILLE PROPERTIES: WEBSITE
================================

HOW TO OPEN
  Double-click index.html. No server, no install, no "localhost" needed.
  (Internet is only used for the WhatsApp links and the map on property pages.)

PAGES (each page has its own CSS and JS file, plus two shared files)
  index.html       css/index.css        js/index.js        Home: slideshow, search, featured homes
  properties.html  css/properties.css   js/properties.js   Search results with filters (buy / rent)
  property.html    css/property.css     js/property.js     One property (opened as property.html?id=...)
  sell.html        css/sell.css         js/sell.js         Sell your property + free valuation form
  about.html       css/about.css        js/about.js        About, story, 11 services, team
  contact.html     css/contact.css      js/contact.js      Contact details + message form

  css/global.css   Colours, fonts, buttons, header, menu, footer (used by every page)
  js/global.js     Menu, forms, carousels, animations (used by every page)
  js/data.js       ★ YOUR CONTENT: listings, prices, testimonials, phone/WhatsApp/email

CHANGING CONTENT
  • Listings: edit js/data.js. Copy a listing block to add a new one; put its photos in images/listings/<name>/.
  • Contact details: js/data.js (company) AND the footer/header in each .html file.
  • Colours: top of css/global.css (--c-navy, --c-gold).

BEFORE GOING LIVE, replace the placeholder content:
  • Prices for listings 4–7 and the new project in js/data.js (currently "Price on request")
  • Sample testimonials in js/data.js (use real client quotes, with permission)
  • Team names and photos in about.html (marked PLACEHOLDER)

FORMS
  With no server, forms open WhatsApp with the message ready to send to your number.
  To receive form submissions by email instead, create a free endpoint (e.g. formspree.io)
  and paste it into FORM_ENDPOINT at the top of js/global.js.

PHOTOS
  All photos are your own. Listing galleries live in images/listings/ (one folder per
  listing, 01.webp is the main photo, card.webp is the card photo, thumbs/ holds the small
  gallery thumbnails).
  Hero photos come in two versions: hero-1.webp (portrait, for phones) and
  hero-1-wide.webp (1920x1080, for laptops and desktops). Replace both if you change one.
  The banner at the top of Properties, About, Sell and Contact reuses a home slide
  (hero-1, hero-3, hero-4 and hero-2), so visitors download each photo only once.
  SPEED: keep page photos small. Hero photos about 100-250 KB, cards under 100 KB.
  Save WebP at quality 70-75; higher quality makes files much bigger for no visible gain.
  Home slides 1, 3 and 4 are free stock photos from Pexels (free for business use, no credit
  required, see pexels.com/license): pexels.com/photo/31817157, /31737860 and /31737862.
  For the sharpest site, send the original full-size photos (WhatsApp "Document", Google
  Drive or email), because WhatsApp shrinks normal photos to about 1280px.
  Your original photo folders (Victoria island 1–7, Renderings) are not used by the site;
  you can keep them as backups or delete them to make the upload smaller.
  images/logo-original.jpg is your original logo; logo-mark.png is a transparent cut-out.

PUBLISHING
  Upload the whole folder to any web host (Netlify, cPanel, GitHub Pages…).

YOUR DOMAIN: summervilleprop.com
--------------------------------
The link-preview picture (what WhatsApp / Facebook show when someone shares the site)
must be a full web address, so the pages use:
  https://summervilleprop.com/images/share-preview.jpg
sitemap.xml lists every page and property for Google, and robots.txt points to it.
When you add a property in js/data.js, add a matching line to sitemap.xml:
  <url><loc>https://summervilleprop.com/property.html?id=THE-ID</loc></url>
Submit it once in Google Search Console (search.google.com/search-console > Sitemaps).

SOCIAL MEDIA BUTTONS
--------------------
The Instagram / Facebook / LinkedIn / YouTube buttons were removed from the footer
because they did not point at real Summerville pages. To bring them back, add a
<ul class="site-footer__social" role="list"> ... </ul> under the footer tagline on
each page, with one <li><a class="icon-btn icon-btn--dark" href="YOUR PAGE LINK" ...>
per account (the styling is still in css/global.css).
