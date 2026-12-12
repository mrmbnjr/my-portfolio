# TODO

## Planning ✅

### 1. Choose tech stack
- [x] Frontend: React + Vite
- [x] Styling: Tailwind CSS
- [x] Database: MySQL
- [x] Animation: Motion (optional)
- [x] Linter: ESLint
- [x] Contact form: Formspree
- [x] Hosting: Vercel

### 2. Set up system architecture
- [x] List the page sections
- [x] Plan the folders: `components/`, `data/`, `public/`
- [x] Decide where content lives (e.g. `src/data/projects.js`)
- [x] Map the flow: visitor → static site on Vercel → Formspree (contact form)

### 3. Install tools and dependencies
- [x] Node.js (current LTS), Git, VS Code
- [x] Create the Vite project
- [x] `npm install`
- [x] `npm install tailwindcss @tailwindcss/vite motion`
- [x] Run `npm run dev` to confirm it works
- [x] Push the first commit to GitHub

## Next

### 4. Prepare content
- [ ] Short intro and headline
- [ ] 3 projects: title, blurb, tech used, links, screenshot
- [ ] About text and skills list
- [ ] Experience and education
- [ ] Resume (`public/resume.pdf`) and social links

### 5. Design the base
- [ ] Wireframe each section (paper is fine), mobile and desktop
- [ ] Set colors and fonts in `src/index.css`

### 6. Build
- [ ] Navbar
- [ ] Hero
- [ ] Projects
- [ ] About and skills
- [ ] Background (experience and education)
- [ ] Contact form and socials
- [ ] Footer

### 7. Polish
- [ ] Terminal touches and animations
- [ ] Check phone, tablet and desktop layouts
- [ ] Image alt text, color contrast, keyboard navigation
- [ ] Page title, description, favicon, social preview image

### 8. Test and deploy
- [ ] `npm run lint` and `npm run build`
- [ ] Deploy to Vercel
- [ ] Test the contact form, links and resume download on the live site
- [ ] Run Lighthouse in Chrome DevTools
