# 🚀 Hari Haran B — 3D Portfolio Website

A **premium, 3D interactive portfolio** built with pure HTML, CSS, and JavaScript (Three.js) — no frameworks, no build tools needed.

## ✨ Features

| Feature | Details |
|---|---|
| 🌐 3D Particle Canvas | Three.js floating particles with mouse parallax in hero |
| 🎴 Flip Card Projects | CSS 3D perspective flip reveals project details |
| ✍️ Typed Text | Animated role cycling (AI Systems, Full-Stack, RAG, etc.) |
| 🖱️ Custom Cursor | Smooth cursor + follower with magnetic hover effects |
| 🎯 Project Filters | Filter by All / AI·ML / Full Stack / IoT |
| 📊 Skill Bars | Intersection-observer animated proficiency bars |
| 📅 Timeline | Career milestone journey section |
| 📬 Contact Form | Client-side validation with send simulation |
| 📄 Resume Download | Direct PDF download button |
| ♿ Accessible | WCAG-compliant: aria labels, keyboard nav, skip links |
| 📱 Responsive | Mobile-first, works on all screen sizes |
| 🌑 Dark Theme | Deep-space dark mode with glassmorphism |

## 📁 Project Structure

```
portfolio/
├── index.html        # Main HTML (all sections)
├── styles.css        # Complete CSS (3D, animations, responsive)
├── main.js           # JavaScript (Three.js, interactions)
├── resume.pdf        # ← Add your actual resume PDF here
├── assets/
│   └── profile.png   # Your profile photo
└── README.md
```

## 🚀 Getting Started

No build tools needed! Just open `index.html` in a browser:

```bash
# Option 1: Open directly
start index.html

# Option 2: Use VS Code Live Server (recommended for development)
# Right-click index.html → "Open with Live Server"

# Option 3: Python simple server
python -m http.server 8080
# Then visit http://localhost:8080
```

## 📋 Customization Checklist

- [ ] Replace `assets/profile.png` with your actual photo
- [ ] Add your `resume.pdf` file to the portfolio root
- [ ] Update email in `index.html` (search for `hariharan.b.dev@gmail.com`)
- [ ] Update project links with your actual GitHub repos
- [ ] Optionally connect contact form to [Formspree](https://formspree.io/) or EmailJS

### Connecting the Contact Form (Formspree — Free)

1. Go to [formspree.io](https://formspree.io/) and create a free account
2. Create a new form and copy your form endpoint
3. In `main.js`, replace the simulation with:

```javascript
const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
  body: JSON.stringify({
    name: nameEl.value,
    email: emailEl.value,
    subject: $('#contact-subject').value,
    message: msgEl.value,
  })
});
```

## 🌐 Deploying

### GitHub Pages (Free)
1. Push this folder to a GitHub repo (e.g., `username.github.io`)
2. Go to Repo Settings → Pages → Source: main branch / root
3. Your site goes live at `https://username.github.io`

### Vercel (Free, Faster)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the portfolio folder
3. Follow the prompts — deployed in 60 seconds!

### Netlify (Free, Drag & Drop)
1. Zip the `portfolio/` folder
2. Go to [netlify.com](https://netlify.com) → Drag & drop the zip
3. Instantly live!

## 🎨 Tech Stack

- **HTML5** — Semantic, accessible markup
- **CSS3** — Variables, Grid, Flexbox, 3D transforms, animations
- **JavaScript (ES6+)** — Vanilla JS, Intersection Observer, Form API
- **Three.js** — 3D particle system, torus knot geometry
- **Google Fonts** — Outfit + Fira Code

## ⚡ Performance Tips

- Profile image is optimized (< 200KB recommended)
- Three.js loaded from CDN with defer
- Intersection Observer for lazy animations (no scroll jank)
- CSS transforms only (no layout thrashing)

---

Built with ❤️ by **Hari Haran B**  
🔗 [LinkedIn](https://www.linkedin.com/in/hari-haran-66ab8629a) · [GitHub](https://github.com/hariharan-balamurugan)
