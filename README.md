# asmith-sec.github.io

Source for my portfolio site: **[asmith-sec.github.io](https://asmith-sec.github.io)**

Plain HTML, CSS and JavaScript. No framework, no build step, no trackers.

- **Locked down.** A strict content security policy allows no inline scripts, no inline styles and nothing from another site. Fonts are self-hosted.
- **Accessible.** Every page passes axe (WCAG 2.2 AA plus best practices) in light and dark, and works from the keyboard.
- **Fast.** Google PageSpeed scored all five pages 100 for performance, accessibility, best practices and SEO on mobile (January 2027).
- **Works without JavaScript.** Scripts add the theme switch, a command menu (`Ctrl K`) and copy buttons. The content doesn't depend on them.

| Path | What's there |
|---|---|
| `index.html`, `pages/` | The pages |
| `css/style.css` | Design tokens, layout and components |
| `css/enhancements.css` | Parts that JavaScript adds, plus print and high contrast |
| `js/theme.js` | Picks light or dark before the first paint |
| `js/main.js` | Everything interactive |

The tools on the projects page live in [conmon-toolkit](https://github.com/asmith-sec/conmon-toolkit). Security contact: [security.txt](https://asmith-sec.github.io/.well-known/security.txt).
