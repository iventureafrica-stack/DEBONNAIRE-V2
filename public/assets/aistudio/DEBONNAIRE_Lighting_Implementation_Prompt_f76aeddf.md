# DÉBONNAIRE — Cinematic Boutique Lighting Implementation Brief

## Master prompt (paste into Codex or ChatGPT)

Act as a senior creative developer, motion designer and optical-lighting shader specialist. Implement an original cinematic retail-lighting system in the existing DÉBONNAIRE storefront, drawing on the lighting behaviour observed in my supplied 30-second perfume website recording. Use my existing DÉBONNAIRE brand identity, Montserrat typography, catalogue, authorised photographs, CMS, navigation and checkout. Do not replace the existing site, imitate the reference site's overall design or import its assets, branding, copy or source code. Match the observed *lighting techniques and motion behaviour* as closely as possible with original visual design and assets.

Before editing, inspect the current repository and report where the homepage hero, product cards, styles, data and accessibility settings live. Preserve the existing functional shopping flows. Implement the system as isolated, reusable components and CSS variables.

### A. Fragrance atmosphere (video 0–7 seconds)
- Start with a near-black backdrop and several layers of light: diffuse scene-coloured gradient, moving soft-focus bokeh, wispy atmospheric haze and a vignette.
- Use an authentic product cutout (transparent PNG or WebP) as an independent, sharply focused foreground layer. Include a restrained surface reflection only if supported by authorised photography. Preserve labels and bottle shapes.
- Set a scene-specific palette. Start with warm amber/gold, cool midnight blue and deep rose/magenta atmospheres. Atmospheric colours must not recolour the actual product photo.
- Crossfade scene, background, foreground and accent treatment in synchrony (initial target 650–900 ms); no abrupt jumps or harsh white flash. Keep surrounding navigation stationary.
- Add slow varied drift and breathing opacity to 5–8 soft-focus lights at distinct positions, sizes, depth and animation phases. Use blurred, radial gradients and translate3d; avoid confetti and hard dots.
- Haze should move slowly behind the bottles. Keep labels, text and calls to action clear; do not fake 3D by distorting product photos.
- Make duration configurable, initially 4.5 seconds per scene. The recording appears to move through scenes quickly, but the source carousel timing cannot be inferred with certainty. Expose manual previous/next, indicators and pause; honour user preference and provide a static reduced-motion alternative.

### B. Illuminated golden thread (video 9–16 seconds)
- Use an original smooth vector curve, with a subtle loop or bend. Start with an understated inactive track.
- Reveal the path from left to right with stroke-dasharray and stroke-dashoffset over an initial 7.6 seconds, with a luminous moving leading edge and restrained halo.
- Synchronize a warm light pulse with each milestone. Every milestone should become legible when reached, not disappear immediately. Product cutouts above the path should fade in naturally.
- Trigger the sequence when it enters the viewport; no forced scroll trapping or automatic scrolling. Allow replay and a readable static state on small screens and reduced-motion settings.
- Implementation choice: native SVG path and requestAnimationFrame, or GSAP Timeline and ScrollTrigger when the site already uses GSAP.

### C. Individual product spotlights (video 18–30 seconds)
- Treat each card as a distinct physical display chamber with a deep warm-material recess, small overhead spotlight and shelf/shadow plane. Keep DÉBONNAIRE's own visual identity and display layout.
- Use separate layers for trim, recess shadows, light falloff, subtle beam, shelf and the actual transparent bottle cutout. The artwork remains sharp and unmodified.
- Make the main pool of light strongest at the upper center directly under the source. Use an elliptical radial gradient that softly falls away into the surrounding material.
- Default state: subtle ambient golden warmth, low glow, preserve label readability. Hover/focus/tap: raise local light intensity over about 450–650 ms, strengthen the lamp halo and gently reveal the bottle. A very small lift (0–3 px) is optional. Do not scale the card or alter grid geometry. Other displays should remain dimmer.
- Use CSS transitions for opacity/transform; support keyboard focus, touch selection and reduced-motion. Avoid flicker, pulsing shopping tiles, generic glassmorphism, glitter and neon spill.
- The reference appears to have selective spotlight enhancement during pointer motion; the video alone does not prove event bindings. Implement hover/focus/tap deliberately and expose brightness as a token.
- Connect each CMS product's existing image to this reusable display component. Do not create duplicate product data. Show placeholder safely only if the asset is missing.

### D. Architecture and quality
- Use Bootstrap 5 layout and utilities if compatible with the project. If the existing app has React, preserve React; do not replace its stack merely for this effect.
- Separate CSS variables for lamp, fill, ambient colour, haze, transition duration and active brightness. Suggested component boundaries: FragranceAtmosphere, GoldenThread, IlluminatedProductDisplay.
- Prefer CSS gradients and a simple SVG path. Only introduce GSAP if coordination requires it. Do not add a WebGL renderer, physics engine, particle framework, cinematic video or third-party storefront SDK without a measured need.
- Use existing data, image URLs, product links and cart interactions. No invented product assets or stock images that imply a product is for sale.
- Lazy-load below-fold imagery; use responsive image sizes and prefer modern image encoding. Maintain predictable card dimensions and no cumulative layout shift from the lighting system.
- Respect prefers-reduced-motion; expose explicit controls; keep keyboard and touch interactions usable.
- Verify desktop and mobile, Safari/Chrome, keyboard focus, touch, paused/hidden tab states, all scenes, route transitions and CMS updates. Target 60 FPS on a representative device; measure rather than claim. Use DevTools to inspect paints, layers, FPS and long tasks. Avoid animating layout-affecting properties.
- Return the changed files, implementation notes, tested states, limitations, asset sources, and any timings or colour values inferred from the video. Deliver a runnable implementation, not a static mockup.

## Acceptance test
1. Hero: all three colour atmospheres change coherently; imagery and labels stay crisp.
2. Bokeh is soft, slow, asymmetrical and clearly behind the product.
3. Golden line reveals progressively; each step becomes illuminated when reached.
4. Gallery: a hovered/focused/tapped display becomes noticeably warmer and brighter without shifting the product grid.
5. UI remains legible and operable on small screens and with motion reduced.
6. Existing navigation, CMS, catalogue and checkout continue working.
7. Record a short side-by-side timing comparison with the supplied reference focused on the effects, not its third-party interface.

## Toolchain
- Bootstrap: https://getbootstrap.com/docs/5.3/
- GSAP Timeline: https://gsap.com/docs/v3/GSAP/Timeline/
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Native CSS gradients, CSS custom properties, CSS transforms/opacity, SVG stroke animation, IntersectionObserver, requestAnimationFrame.
- Browser developer tools and Playwright for interaction and responsive validation.
- Optional Figma plugin: Figma motion implementation, shader work, design-to-code, and prototyping skills.
- ChatGPT tools: Video Understanding for analysis, image generation only for authorised original creative assets (never silently replace catalogue images), Sites skill if building in ChatGPT Sites.

## Starter file
Open DEBONNAIRE_Lighting_Starter.html directly in your browser or serve it with a local static server. Bootstrap CSS is loaded from CDN, with a native CSS layout fallback; the lighting engine does not need internet access or GSAP. Sample bottle forms and fragrance names are illustrative. Replace them with your own authorised transparent product photos, and integrate the components into the existing storefront before deployment. The supplied recording does not expose its actual CSS, shaders, assets, selected event handlers or precise timing, so these settings are starting values rather than verified originals.
