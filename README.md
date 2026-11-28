# YeetPro

A personal blog built with simple HTML/CSS/JS. Deployed on Netlify/Vercel.

## Overview

YeetPro is about **maxxing local hardware for AI** - proving that powerful AI doesn't require expensive cloud credits or enterprise licenses. Running local LLMs on constrained hardware with llama.cpp and optimizing for token efficiency.

## Local Development

```bash
cd ~/projects/websites/yeetpro
python3 -m http.server 8000
```

Then visit: http://localhost:8000

## Deployment to Netlify (Recommended)

### Option 1: Drag & Drop
1. Go to https://app.netlify.com/drop
2. Drag the `~/projects/websites/yeetpro` folder
3. Site is live instantly!

### Option 2: Connect GitHub Repo (Better for updates)
1. Push this project to a new GitHub repo
2. In Netlify: Sites → Add new site → Import an existing project → Git
3. Select your repo, build command: `none`, publish directory: `.`
4. Click "Deploy site"

### Connect Your Domain (yeetpro.com)
1. In Netlify dashboard, go to Domain settings
2. Click "Add custom domain" → Enter "yeetpro.com"
3. Get DNS records from Netlify
4. Update your domain registrar's DNS:
   - **A record**: Points to Netlify's IP (they provide it)
   - **CNAME record**: If using subdomain like blog.yeetpro.com

## Deployment to Vercel Alternative

1. Push to GitHub
2. Go to https://vercel.com/new
3. Import your repo
4. Build settings: Command `none`, Output directory `.`
5. Add domain "yeetpro.com" in project settings

## Design System

This site uses the **REI Cedar Design System** - a nature-inspired color palette with:
- Primary Spruce: `#1f513f`
- Background: `#fff`, `#f7f5f3`
- Text Primary: `rgba(46, 46, 43, 0.9)`
- Border: `#d5cfc3`

## Adding Blog Posts

Edit the `posts` array in `app.js`:

```javascript
const posts = [
    {
        id: 5,
        title: "Your Post Title",
        excerpt: "Short description...",
        date: "May 15, 2024",
        category: "Tech",
        image: "/images/post-image.jpg"
    }
];
```

## Current Files

- `index.html` - Main home page
- `styles.css` - All styling (Cedar Design System)
- `app.js` - Dynamic content loading
- `about.html` - About page
- `images/` - Blog post images

## Future Plans

- [ ] Add blog posts page with dynamic routing
- [ ] Implement search functionality
- [ ] Add category filtering
- [ ] Create about page content
- [ ] Set up Netlify/Vercel deployment
- [ ] Add Cloudflare CDN
