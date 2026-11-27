require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const path = require("path");
const { db, initDb } = require("./db");
const { requireAuth } = require("./middleware");

const app = express();
const PORT = process.env.PORT || 3000;
if (!process.env.JWT_SECRET) {
  console.warn("JWT_SECRET is not set. Using a development-only secret; set it in .env before deployment.");
  process.env.JWT_SECRET = "dev-only-change-this-secret";
}
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

const safeUser = ({ id, name, email, bio }) => ({ id, name, email, bio: bio || "" });
const makeToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "DevHub API" }));

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
  if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
  await db.read();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (db.data.users.some(u => u.email === normalizedEmail)) return res.status(409).json({ message: "An account with this email already exists." });
  const user = {
    id: crypto.randomUUID(), name: String(name).trim().slice(0, 60), email: normalizedEmail,
    passwordHash: await bcrypt.hash(String(password), 12), bio: "", createdAt: new Date().toISOString()
  };
  db.data.users.push(user);
  await db.write();
  res.status(201).json({ token: makeToken(user), user: safeUser(user) });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  await db.read();
  const user = db.data.users.find(u => u.email === String(email || "").trim().toLowerCase());
  if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  res.json({ token: makeToken(user), user: safeUser(user) });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  await db.read();
  const user = db.data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found." });
  res.json({ user: safeUser(user) });
});

app.get("/api/projects", async (_req, res) => {
  await db.read();
  const projects = [...db.data.projects].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ projects });
});

app.post("/api/projects", requireAuth, async (req, res) => {
  const { title, description, tech, link } = req.body || {};
  if (!title || !description) return res.status(400).json({ message: "Project title and description are required." });
  const project = {
    id: crypto.randomUUID(), title: String(title).trim().slice(0, 80),
    description: String(description).trim().slice(0, 500),
    tech: Array.isArray(tech) ? tech.slice(0, 8).map(x => String(x).trim()).filter(Boolean) : [],
    link: link ? String(link).trim().slice(0, 250) : "",
    authorId: req.user.id, createdAt: new Date().toISOString()
  };
  await db.read();
  db.data.projects.push(project);
  await db.write();
  res.status(201).json({ project });
});

app.delete("/api/projects/:id", requireAuth, async (req, res) => {
  await db.read();
  const project = db.data.projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (project.authorId !== req.user.id) return res.status(403).json({ message: "You can only delete your own projects." });
  db.data.projects = db.data.projects.filter(p => p.id !== req.params.id);
  db.data.comments = db.data.comments.filter(c => c.projectId !== req.params.id);
  await db.write();
  res.json({ message: "Project deleted." });
});

app.get("/api/projects/:id/comments", async (req, res) => {
  await db.read();
  const comments = db.data.comments.filter(c => c.projectId === req.params.id)
    .sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
  res.json({ comments });
});

app.post("/api/projects/:id/comments", requireAuth, async (req, res) => {
  const { body } = req.body || {};
  if (!body || !String(body).trim()) return res.status(400).json({ message: "Comment cannot be empty." });
  await db.read();
  if (!db.data.projects.some(p => p.id === req.params.id)) return res.status(404).json({ message: "Project not found." });
  const user = db.data.users.find(u => u.id === req.user.id);
  const comment = { id: crypto.randomUUID(), projectId: req.params.id, authorId: req.user.id,
    authorName: user?.name || "Developer", body: String(body).trim().slice(0, 400), createdAt: new Date().toISOString() };
  db.data.comments.push(comment);
  await db.write();
  res.status(201).json({ comment });
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "public", "index.html")));

initDb().then(() => {
  app.listen(PORT, () => console.log(`DevHub is running at http://localhost:${PORT}`));
}).catch(err => { console.error("Could not initialize database:", err); process.exit(1); });