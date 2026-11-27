# DevHub — Full Stack Developer Community Platform

**Aman Kumar Gupta** · Roll No. **202410101150201**  
**Department:** Database Management System

DevHub is a responsive full-stack web application where developers can create an account, publish projects, explore community work and leave feedback through comments.

## Highlights

- Responsive landing page and project showcase
- User registration and login with hashed passwords
- JWT-based protected API routes
- Create and delete your own projects
- Project technology tags and optional live/repository link
- REST API with validation and ownership checks
- JSON-file persistence through a small Node.js file-store module for a simple local setup
- Demo showcase cards appear until the first real project is published

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Data storage | JSON file (Node.js `fs`) |
| Utilities | dotenv, cors |

## Run locally

**Prerequisite:** Node.js 20 or newer.

1. Download or clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell, use `Copy-Item .env.example .env`.
4. Open `.env` and replace `JWT_SECRET` with a long random secret.
5. Start the app:
   ```bash
   npm run dev
   ```
6. Visit **http://localhost:3000**.

The database file is created automatically at `data/db.json` after the server starts. It is intentionally excluded from Git.

## API overview

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | API health check | Public |
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Sign in | Public |
| GET | `/api/auth/me` | Get current user | Token |
| GET | `/api/projects` | List projects | Public |
| POST | `/api/projects` | Publish a project | Token |
| DELETE | `/api/projects/:id` | Delete own project | Token |
| GET | `/api/projects/:id/comments` | List project comments | Public |
| POST | `/api/projects/:id/comments` | Add a comment | Token |

Protected endpoints expect `Authorization: Bearer <token>`.

## Project structure

```text
devhub-fullstack/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── db.js
│   ├── middleware.js
│   └── server.js
├── data/                 # created at runtime; ignored by Git
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Security and production notes

- Passwords are hashed with bcryptjs; plaintext passwords are never stored.
- JWT secret must be changed before deployment.
- The included JSON-file database is suitable for a learning/demo project, not concurrent production workloads.
- For a production deployment, use a managed database, HTTPS, rate limiting, stricter CORS rules, input sanitization, and secure cookie-based sessions or carefully managed tokens.
- The comments API is included as a backend extension point; a comment UI can be added as a future enhancement.

## Future enhancements

- Add profile editing and avatar uploads
- Build a full comments and feedback interface
- Add search, filters and project categories
- Migrate persistence to MongoDB or PostgreSQL
- Add admin moderation and deployment pipeline

## Author

**Aman Kumar Gupta**  
Roll No.: 202410101150201
