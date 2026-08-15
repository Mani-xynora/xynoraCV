# Xynora CV Studio

A full-featured, client-side resume builder — design, customize, and export professional CVs entirely in your browser.

Built with vanilla HTML, CSS, and JavaScript, Xynora CV Studio runs fully on the client side with `localStorage` for data persistence — no backend, no frameworks, no dependencies beyond a few CDN libraries for export.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## ✨ Features

### Authentication
- Login, Sign Up, and Forgot Password flows with clear validation and loading states
- Remember-me session handling (persists or expires per user preference)
- Simulated Google sign-in (no real OAuth provider)
- Responsive, premium auth UI with dark mode support

### CV Editor
- Real-time inline editing with Edit Mode, drag-and-drop section reordering, and undo/redo
- Sections: Work Experience, Education, Projects, Certifications, References, Skills, Languages
- Photo upload with an advanced canvas photo editor (crop, rotate, flip, zoom, filters)
- Multi-profile support — create and switch between multiple CVs

### Templates & Design
- 20+ professional templates across Professional, Creative, Industry, Layout, and Special categories
- Full design customization: color themes, presets, 6 fonts + 9 font pairings, and advanced typography controls
- Control over backgrounds, gradients, shadows, border radius, spacing, section dividers, and sidebar styling

### Export Formats
- PDF, DOCX, TXT (ATS-friendly), Markdown, LaTeX, Image (PNG), HTML, and Print
- Copy-ready output for LinkedIn, Indeed, and Email
- QR code generation for the CV

### Smart Tools
- AI Writing Assistant (rule-based) — summaries, action verbs, ATS keywords, and weak-phrase improvements
- Resume Score with detailed ATS analysis
- Keyword Optimizer — compares your CV against a job description
- Cover Letter Builder (4 templates × 4 tones)
- LinkedIn profile import (URL, paste, or JSON)
- Version history with restore, and JSON backup/restore of all data

### UX & Extras
- Gamification: XP, levels, achievements, and daily streaks
- Responsive device preview (mobile, tablet, desktop) with orientation and dark-mode simulation
- Multi-language section headers (English, Spanish, French)
- Fully responsive, mobile-first UI with dark/light themes, accessible focus states, and smooth animations

---

## 🚀 Getting Started

This is a static site — no build step required.

**Option 1 — Open directly**

```bash
start index.html
```

**Option 2 — Local server (recommended)**

```bash
# with Python
python -m http.server 8000

# or with Node
npx serve . -l 3000
```

Then open `http://localhost:3000` in your browser.

## 🗂️ Project Structure

```
├── index.html   # Application markup (auth + editor + panels + modals)
├── styles.css   # Design system, components, and responsive rules
├── script.js    # All application logic (auth, editor, exports, tools)
└── logo.png     # Brand logo
```

## 🧩 Tech Stack

- **Core:** HTML5, CSS3, Vanilla JavaScript
- **Fonts & Icons:** Google Fonts, Font Awesome 6
- **Export libraries (CDN):** html2pdf.js, html2canvas, docx, FileSaver
- **Storage:** `localStorage` / `sessionStorage`

## 📌 Notes

- This is a **client-side demo** — authentication and password storage are simulated via `localStorage` and are not secure for production use. No email is actually sent for password resets, and the Google button does not perform real OAuth.
- All user data lives in the browser's local storage.

---

## 📄 License

This project is for educational/demo purposes. Use it freely to learn from or build upon.
