import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import YAML from "yaml";
import { Store, safe } from "./store.js";
export async function createApp(root) {
  const app = express(),
    store = new Store(root),
    token = randomUUID();
  await store.init();
  app.use((req, res, next) => {
    const host = req.headers.host || "";
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host))
      return res
        .status(403)
        .json({ error: "localhost에서만 접근할 수 있습니다" });
    if (req.headers.origin && req.headers.origin !== `http://${host}`)
      return res
        .status(403)
        .json({ error: "다른 사이트에서 접근할 수 없습니다" });
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  app.get("/api/session", async (req, res) =>
    res.json({
      token,
      config: YAML.parse(
        await fs.readFile(await safe(root, "_config.yml"), "utf8"),
      ),
    }),
  );
  app.use("/api", (req, res, next) => {
    if (req.headers["x-editor-token"] !== token)
      return res.status(403).json({ error: "인증 실패" });
    next();
  });
  app.use(express.json({ limit: "8mb" }));
  let writes = Promise.resolve();
  const mutate = (fn) => {
    const pending = writes.then(fn);
    writes = pending.catch(() => {});
    return pending;
  };
  app.get("/api/posts", async (req, res) => res.json(await store.list()));
  app.post("/api/save", async (req, res) =>
    res.json(await mutate(() => store.save(req.body))),
  );
  app.post("/api/draft", async (req, res) =>
    res.json(await mutate(() => store.draft(req.body))),
  );
  app.post("/api/delete", async (req, res) => {
    await mutate(() => store.remove(req.body));
    res.json({ ok: true });
  });
  app.post(
    "/api/image",
    express.raw({ type: "application/octet-stream", limit: "15mb" }),
    async (req, res) => res.json(await store.upload(req.body)),
  );
  app.use("/assets", async (req, res, next) => {
    try {
      const f = await safe(root, "assets" + decodeURIComponent(req.path));
      res.sendFile(f, { dotfiles: "allow" });
    } catch (e) {
      next(e);
    }
  });
  app.use(express.static(path.join(root, "editor/dist")));
  app.use((err, req, res, next) =>
    res.status(400).json({ error: err.message }),
  );
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
  );
  const app = await createApp(root);
  app
    .listen(4318, "127.0.0.1", () =>
      console.log("블로그 에디터: http://127.0.0.1:4318 (종료: Ctrl+C)"),
    )
    .on("error", (e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
}
