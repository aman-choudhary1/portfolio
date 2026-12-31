<div align="center">

<img src="public/logo.svg" alt="Portfolio logo" width="72" />

# Aman Choudhary | Portfolio

**An interactive 3D developer portfolio with a liquid-chrome hero that talks.**

[![Live demo](https://img.shields.io/badge/Live_demo-Visit_site-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://portfolio-nine-green-62.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge)](https://www.linkedin.com/in/aman-choudhary-13b79b16a)

![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_3-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?logo=framer&logoColor=white)

</div>

## About

I'm Aman, a full stack developer working with Node.js, React and PostgreSQL. I currently build government education platforms at IIT Bhilai (IBITF). This repository is the source of my portfolio site.

## Highlights

- **Liquid-chrome hero:** a raw WebGL shader over a CPU fluid simulation. Move the pointer to part the liquid.
- **Talking 3D skeleton:** press <kbd>Space</kbd> or tap the skull. An anatomical skeleton forms out of the liquid and speaks the intro, with its jaw driven by the audio, its head following your pointer, and synced subtitles.
- **Scroll-driven 3D computer:** a model that glides between sections as you scroll.
- **Command palette:** press <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>K</kbd> to jump anywhere.
- **Built-in terminal:** scroll past the hero, open it and type `help`.
- **Smooth scrolling and motion** with Lenis and Framer Motion.

## Featured projects

| | |
|:---:|:---:|
| [<img src="src/assets/auctionlens.jpg" alt="AuctionLens tender search home page" />](https://github.com/aman-choudhary1/Gem-lance)<br>**[AuctionLens](https://github.com/aman-choudhary1/Gem-lance)**<br>One search for government tenders, GeM bids and auctions across India | [<img src="src/assets/shiksha-drishti.jpg" alt="Shiksha Drishti state overview dashboard" />](https://github.com/aman-choudhary1/Shiksha-Drishti)<br>**[Shiksha Drishti](https://github.com/aman-choudhary1/Shiksha-Drishti)**<br>Education intelligence platform for Samagra Shiksha Chhattisgarh |
| [<img src="src/assets/shiksha-abhyas.jpg" alt="Shiksha Abhyas question bank" />](https://github.com/aman-choudhary1/Shiksha-Abhyas)<br>**[Shiksha Abhyas](https://github.com/aman-choudhary1/Shiksha-Abhyas)**<br>Bilingual TET practice with timed tests and reports | [<img src="src/assets/levelup-os.jpg" alt="LevelUp OS dashboard" />](https://github.com/aman-choudhary1/levelupOS)<br>**[LevelUp OS](https://github.com/aman-choudhary1/levelupOS)**<br>Exam preparation, learning and job search in one place |

Also on the site: [VMeet](https://github.com/aman-choudhary1/vmeet), a WebRTC video meeting app, and a MERN e-commerce platform.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, React Router, Tailwind CSS |
| 3D and graphics | Three.js, React Three Fiber, Drei, custom GLSL shaders |
| Motion | Framer Motion, Lenis, React Parallax Tilt |
| Contact form | EmailJS |
| Build and hosting | Vite, Vercel |

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/aman-choudhary1/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open <http://localhost:5173>.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

### Contact form

The form uses [EmailJS](https://www.emailjs.com). Copy `.env.example` to `.env.local` and fill in the service ID, template ID and public key; add the same three variables in Vercel for the live site. Until they are set, the form opens the visitor's mail app with the message filled in.

## Project structure

```text
public/              3D models, intro audio and logo
src/
├── assets/          images and icons
├── components/      page sections and UI
│   └── canvas/      WebGL and Three.js scenes
├── constants/       all site content (projects, experience, links)
├── hoc/             section wrapper
└── utils/           motion presets, smooth scroll and speech hooks
```

To change the site's content, edit [`src/constants/index.js`](src/constants/index.js).

## Credits

3D models:

- Skeleton: [Écorché](https://github.com/Charleeh/ecorche), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. [Changes made](public/skeleton/license.txt); the modified model is shared under the same licence.

The other two are licensed under [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). The desktop PC is served as a compressed version of the original.

- ["Gaming Desktop PC"](https://sketchfab.com/3d-models/gaming-desktop-pc-d1d8282c9916438091f11aeb28787b66) by [Yolala1232](https://sketchfab.com/Yolala1232)
- ["Stylized planet"](https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70) by [cmzw](https://sketchfab.com/cmzw)

## Contact

Open to work and collaboration. Reach me on [LinkedIn](https://www.linkedin.com/in/aman-choudhary-13b79b16a) or [GitHub](https://github.com/aman-choudhary1).
