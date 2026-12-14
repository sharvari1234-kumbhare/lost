# LostFound Portal

A mobile-first campus lost-and-found portal: report lost or found items, search and filter listings, submit ownership claims, get match suggestions and notifications, and moderate everything from an admin dashboard.

> **Prototype notice:** this version is a static front end. Accounts, reports and claims are saved in the visitor's own browser (`localStorage`), and role checks run client-side. It is great for demos and design review, but it is not secure or shared between users. See "Going to production" below.

## Run locally

```bash
npm run dev      # serves the folder with `npx serve`
```

Or open `index.html` directly in a browser.

Demo accounts (password `demo123`):

| Role    | Login               |
| ------- | ------------------- |
| Student | aisha@college.edu   |
| Student | rahul@college.edu   |
| Admin   | admin@college.edu   |

To reset the demo data, clear this site's storage in your browser (key `lfp1`).

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/lostfound-portal.git
git push -u origin main
```

## Deploy to Vercel

**Dashboard (easiest)**

1. Go to https://vercel.com/new and import the GitHub repository.
2. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
3. Click **Deploy**. Every push to `main` redeploys automatically.

**CLI**

```bash
npm i -g vercel
vercel --prod
```

## Project structure

```
index.html    page shell
styles.css    design tokens, light/dark themes, components
app.js        routing, state, views, admin tools
vercel.json   clean URLs and security headers
```

## Going to production

To make this a real multi-user app, replace the `localStorage` state in `app.js` with a backend:

- Database: PostgreSQL (Neon or Supabase) with Users, Items, Claims, Messages and Notifications tables
- Auth: hashed passwords with sessions or JWT, plus server-side role checks for admin routes
- Images: Vercel Blob, Cloudinary or S3
- API: Vercel serverless functions or a Next.js app with input validation and rate limiting

## Load testing with Apache JMeter (5.6+)

The plan in `tests/lostfound-load-test.jmx` simulates students loading the home page, stylesheet and script, and checks status codes, page content and a 2 s response time. Every setting can be overridden with `-J` properties (defaults: 20 users, 10 s ramp-up, 5 loops, 1 s think time).

```bash
# Headless run + HTML dashboard (the report folder must not already exist)
jmeter -n -t tests/lostfound-load-test.jmx -Jhost=your-app.vercel.app -Jusers=20 -Jramp=10 -Jloops=5 -l results.jtl -e -o report

# Against a local server (npm run dev prints the port)
jmeter -n -t tests/lostfound-load-test.jmx -Jhost=localhost -Jprotocol=http -Jport=3000 -l results.jtl -e -o report
```

Open `report/index.html` for throughput, response-time and error charts. Keep the load modest when testing a hosted free plan.
