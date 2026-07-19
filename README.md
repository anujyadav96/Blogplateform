# BlogSpace — Simple Blog Platform with Comments

A simple, full-stack blogging platform built with **Node.js + Express + EJS**.
Uses a lightweight JSON file database (`lowdb`) — no external database setup
needed, so it deploys anywhere in minutes.

## Features
- User registration, login, logout (session-based auth, hashed passwords)
- Create, edit, delete blog posts (only the author can edit/delete their own)
- Comment on posts (only the author can delete their own comment)
- Server-rendered pages (EJS) **and** a parallel RESTful JSON API under `/api`
- Simple, clean, responsive UI

## Project Structure
```
blog-platform/
├── server.js              # App entry point
├── db.js                  # lowdb (JSON file) database setup
├── data/db.json            # the "database" file (auto-created)
├── middleware/auth.js      # auth guards
├── routes/
│   ├── authRoutes.js       # register/login/logout (web + /api/auth/*)
│   ├── postRoutes.js       # posts CRUD (web + /api/posts/*)
│   └── commentRoutes.js    # comments (web + /api/posts/:id/comments, /api/comments/:id)
├── views/                  # EJS templates
└── public/css/style.css    # styling
```

## Run Locally
```bash
cd blog-platform
npm install
cp .env.example .env      # edit SESSION_SECRET if you like
npm start
```
Visit **http://localhost:3000**

## REST API Reference
| Method | Endpoint                     | Auth | Description             |
|--------|-------------------------------|------|--------------------------|
| POST   | /api/auth/register            | –    | Create account           |
| POST   | /api/auth/login               | –    | Log in                   |
| POST   | /api/auth/logout              | ✔    | Log out                  |
| GET    | /api/posts                    | –    | List all posts           |
| GET    | /api/posts/:id                | –    | Get one post + comments  |
| POST   | /api/posts                    | ✔    | Create post               |
| PUT    | /api/posts/:id                | ✔ (owner) | Update post          |
| DELETE | /api/posts/:id                | ✔ (owner) | Delete post          |
| GET    | /api/posts/:id/comments       | –    | List comments on a post  |
| POST   | /api/posts/:id/comments       | ✔    | Add comment               |
| DELETE | /api/comments/:id             | ✔ (owner) | Delete comment       |

## Deployment (free & simple options)

### Option A — Render.com
1. Push this folder to a GitHub repo.
2. On [render.com](https://render.com) → **New → Web Service** → connect the repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variable `SESSION_SECRET` (any random string).
6. Deploy. Render gives you a live URL.
   > Note: Render's free tier disk resets on redeploy, so `data/db.json` will
   > reset too. For persistent data, add a Render "Disk" mounted at `/data`
   > and point `db.js` to that path, or upgrade to a real database later.

### Option B — Railway.app
1. Push to GitHub, then **New Project → Deploy from GitHub repo** on railway.app.
2. Railway auto-detects Node.js, runs `npm install` and `npm start`.
3. Add `SESSION_SECRET` under Variables.
4. Attach a Railway Volume mounted at `/app/data` if you want the JSON DB to persist across deploys.

### Option C — Any VPS (e.g. a $5 droplet)
```bash
git clone <your-repo>
cd blog-platform
npm install
npm install -g pm2
pm2 start server.js --name blogspace
```

## Notes / Next Steps
- The JSON file database is intentionally simple for learning/deployment ease.
  To scale up, swap `db.js` for MongoDB (Mongoose) or PostgreSQL (Prisma) —
  the route files won't need major changes since the query calls are isolated
  in `db.js`.
- Passwords are hashed with bcrypt before storage — never stored in plain text.
