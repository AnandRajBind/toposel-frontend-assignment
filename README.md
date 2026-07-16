# Toposel Frontend Assignment

![WordPress](https://img.shields.io/badge/WordPress-6.x-21759B?logo=wordpress&logoColor=white)
![Elementor](https://img.shields.io/badge/Elementor-Compatible-92003B?logo=elementor&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D%20Experience-black?logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-Animation-88CE02)
![Lighthouse](https://img.shields.io/badge/Lighthouse-Performance%20Ready-F44B21?logo=lighthouse&logoColor=white)
![Responsive](https://img.shields.io/badge/Responsive-320px%20to%201920px-0A66C2)

## Project Overview

Toposel is a premium WordPress front-end concept built to present a modern shampoo product experience with an editorial layout, premium motion, and an interactive 3D product showcase.

The project is structured to support a recruiter-level submission with a clear separation between visual styling, motion design, and interactive 3D logic. The current implementation focuses on clean semantics, responsive behavior, performance-minded rendering, and maintainable asset organization.

## Features

- Premium hero section with strong visual hierarchy
- Reusable semantic layout for marketing sections
- Interactive 3D shampoo bottle experience with Three.js
- Premium GSAP motion system for fades, reveals, and micro-interactions
- Mobile-first responsive design from 320px and up
- Accessible navigation, skip link, and meaningful document structure
- Performance-conscious styling with containment and reduced paint cost
- Lighthouse-oriented resource hints and lazy behavior
- Production-oriented CSS architecture with variables and utility classes

## Tech Stack

- WordPress
- Elementor
- HTML5
- CSS3
- JavaScript ES Modules
- Three.js
- GSAP
- OrbitControls from Three.js examples
- LocalWP for local development

## Folder Structure

```text
D:/toposel-frontend-assignment
├── README.md
├── toposel-semantic.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── shampoo-bottle-3d.js
│   ├── gsap/
│   │   └── animations.js
│   ├── three/
│   ├── images/
│   └── fonts/
└── components/
```

### Folder Roles

- `assets/css/` - global styles, utilities, responsive rules, and layout tokens
- `assets/js/` - Three.js interactive module and supporting front-end logic
- `assets/gsap/` - premium motion system and animation orchestration
- `assets/three/` - reserved for Three.js-specific assets if the scene is expanded later
- `assets/images/` - optimized visual assets and exported screenshots
- `assets/fonts/` - local font files if custom font hosting is required
- `components/` - reusable UI pieces or section-level building blocks

## Installation

### Local Development

1. Install [LocalWP](https://localwp.com/).
2. Create a new WordPress site using the latest available WordPress version.
3. Install and activate Elementor.
4. Install or assign the Hello Elementor theme.
5. Add the child theme and custom assets from this repository.
6. Place the CSS file in the active theme or child theme asset pipeline.
7. Load the Three.js and GSAP modules only on the pages that need them.
8. Verify the site in desktop and mobile breakpoints.

### Notes

- The current repository is front-end focused and is intended to be integrated into a WordPress child theme or custom Elementor workflow.
- If you wire this into WordPress, enqueue the CSS and JavaScript through the child theme or a small companion plugin.

## Screenshots

Add final screenshots here once the WordPress build is connected and rendered locally.

Recommended screenshots:

- `assets/images/screenshots/home-desktop.png`
- `assets/images/screenshots/home-tablet.png`
- `assets/images/screenshots/home-mobile.png`
- `assets/images/screenshots/3d-interaction.png`

Suggested capture set:

- Desktop hero and navigation
- Mobile responsive layout
- Three.js bottle interaction
- GSAP reveal section

## Responsive

The layout is designed mobile-first and scales smoothly through the following breakpoints:

- 320px
- 375px
- 425px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Responsive goals:

- No horizontal overflow
- Clear spacing rhythm at every breakpoint
- Readable typography on small screens
- Touch-friendly controls and links
- Stable hero and product presentation on larger screens

## 3D Interaction

The 3D bottle experience is built with Three.js and OrbitControls.

Interaction features:

- Mouse rotation
- Touch rotation
- Smooth damping
- Soft studio lighting
- Environment map support
- Responsive canvas sizing
- Lazy loading for better initial performance
- Proper cleanup on destroy
- Memory-safe lifecycle management

## Performance

Performance goals and current optimizations:

- CSS containment for heavy sections
- Preloaded CSS and module resources
- GSAP and Three.js loaded as modules
- Offscreen 3D rendering pause/resume behavior
- Reduced paint cost on decorative containers
- Balanced heading wrapping to reduce layout shift
- Mobile-first CSS to keep payload and layout stable

Recommended production targets:

- Lighthouse Performance: 95+
- Lighthouse Accessibility: 100
- Lighthouse SEO: 100
- Lighthouse Best Practices: 100

## Deployment

Recommended deployment flow:

1. Build and validate the WordPress child theme locally.
2. Test the site in LocalWP across desktop and mobile breakpoints.
3. Push the theme and custom assets to a staging environment.
4. Run Lighthouse audits on the staging site.
5. Confirm responsive behavior, 3D interaction, and animation performance.
6. Deploy to production only after validation is complete.

Suggested hosting approach:

- WordPress installed on a production-capable host
- Child theme versioned in GitHub
- Optional companion plugin for custom widgets or interaction modules
- Media optimized before upload

## Credits

- WordPress for the CMS foundation
- Elementor for visual page composition
- Hello Elementor theme as the base theme pattern
- Three.js for the interactive 3D product scene
- GSAP for premium motion design
- LocalWP for local development workflow

## Future Improvements

- Convert the prototype into a full WordPress child theme
- Package the 3D bottle as a reusable Elementor widget
- Add a custom plugin for enqueueing and component registration
- Integrate real image assets and optimized WebP/AVIF files
- Add structured data, OG tags, and canonical management in WordPress
- Build a shared design system for repeatable page sections
- Add automated Lighthouse checks in CI
- Create a real screenshot gallery for the README
- Expand the 3D scene with product state changes and configurable labels

## Submission Checklist

- [x] Semantic HTML structure
- [x] Production-level CSS architecture
- [x] Three.js 3D bottle module
- [x] GSAP animation system
- [x] Responsive optimization across common breakpoints
- [x] Lighthouse-oriented performance improvements
- [x] Accessible navigation and document structure
- [x] Professional folder organization
- [x] README documentation
- [ ] WordPress child theme scaffold
- [ ] Elementor integration inside WordPress
- [ ] Final screenshots added
- [ ] Staging deployment validation
- [ ] Lighthouse audit report attached

## License

This project is provided as a frontend assignment submission and may be adapted for portfolio or review purposes.
