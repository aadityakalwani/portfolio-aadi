# Hardening log (1 Dec 2026)

## Shipped
- Hero: name "Aaditya Kalwani" fades in above the network when the forward pass ends. It hides on Replay. Reduced motion shows it at once. On narrow screens it sits in flow above the network.
- Chapters 01 to 03: shorter copy, larger and darker text, soft backing on narrow screens. Chapter 04 gets a backing on narrow screens.
- Scroll cue: bold pill label and a bouncing double chevron. Static under reduced motion.
- OG image: now og.png (1200x630 PNG, absolute URL, cache-busted) in index.html and m.html.

## Checked, no change needed
- All outbound links return 200. CV PDF returns 200 application/pdf.
- No console errors or failed requests on desktop (index.html) and phone (m.html).
- No horizontal overflow at 375. All images have width and height, and lazy loading.
- Favicon, apple-touch-icon, canonical, twitter summary_large_image present.

## Open questions for Aadi
- The CV on the site (assets/Aadi-Kalwani-CV.pdf, 91 KB, updated 1 Dec) is newer than cv-v2 in Placement2027 (26 Nov). Confirm the site copy is the CV you want public.
- AADI_MASTER_PROFILE.md was not found, so the claims in copy were not re-checked against it.
- Phones get m.html, which loops the network and has no 01 to 04 chapters, so the name reveal and chapter copy apply to desktop and tablet only. Say if you want a name line on m.html too.
