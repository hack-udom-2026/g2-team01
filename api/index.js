import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

const items = [
  { id: 1, title: "ทำแบบฝึกหัดภาษาอังกฤษหน่วยที่ 3" },
  { id: 2, title: "สรุปเนื้อหาประวัติศาสตร์สมัยสุโขทัย" },
  { id: 3, title: "ฝึกพิมพ์ดีดภาษาไทย 15 นาที" }
];
let nextId = 4;

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "กรุณากรอกชื่อการบ้าน" });
  const item = { id: nextId++, title };
  items.push(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const item = items.find((entry) => entry.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: "ไม่พบรายการ" });
  if (typeof req.body?.title === "string") {
    const title = req.body.title.trim();
    if (!title) return res.status(400).json({ error: "กรุณากรอกชื่อการบ้าน" });
    item.title = title;
  }
  res.json(item);
});

app.delete("/api/items/:id", (req, res) => {
  const index = items.findIndex((entry) => entry.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "ไม่พบรายการ" });
  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
