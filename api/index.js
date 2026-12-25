import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let tableReady = null;
app.use(async (req, res, next) => {
  if (!tableReady) {
    tableReady = env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL
      )
    `).run().catch((error) => {
      tableReady = null;
      throw error;
    });
  }
  await tableReady;
  next();
});

app.get("/api/items", async (req, res) => {
  const { results } = await env.DB.prepare("SELECT id, title FROM items ORDER BY id").all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "กรุณากรอกชื่อการบ้าน" });
  const { results } = await env.DB.prepare("INSERT INTO items (title) VALUES (?) RETURNING *").bind(title).all();
  res.status(201).json(results[0]);
});

app.put("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  const existing = await env.DB.prepare("SELECT id, title FROM items WHERE id = ?").bind(id).first();
  if (!existing) return res.status(404).json({ error: "ไม่พบรายการ" });
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : existing.title;
  if (!title) return res.status(400).json({ error: "กรุณากรอกชื่อการบ้าน" });
  const { results } = await env.DB.prepare("UPDATE items SET title = ? WHERE id = ? RETURNING *").bind(title, id).all();
  res.json(results[0]);
});

app.delete("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = await env.DB.prepare("DELETE FROM items WHERE id = ?").bind(id).run();
  if (!result.meta?.changes) return res.status(404).json({ error: "ไม่พบรายการ" });
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
