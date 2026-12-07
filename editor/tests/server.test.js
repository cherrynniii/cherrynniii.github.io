import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Store, safe, parsePost } from "../server/store.js";
import { createApp } from "../server/index.js";
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  "base64",
);
async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "blog-editor-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, "_posts"));
  await fs.writeFile(path.join(root, "_config.yml"), "baseurl: /blog\n");
  await fs.writeFile(
    path.join(root, ".gitignore"),
    "editor/.local/\nassets/images/posts/editor-*\n",
  );
  const store = new Store(root);
  await store.init();
  return { root, store };
}
const article = (body = "## 본문\n\n**굵게**\n") => ({
  meta: {
    title: "테스트 글",
    date: "2026-12-07 12:00:00 +0900",
    categories: ["CS"],
    subcategory: "네트워크",
    tags: ["태그"],
  },
  visibility: "public",
  body,
});
test("Markdown 원문, HTML/Liquid 및 추가 메타데이터 보존 / 충돌 감지", async (t) => {
  const { root, store } = await fixture(t);
  const raw =
    '---\ntitle: 기존\ndate: 2026-12-07 12:00:00 +0900\ncustom: yes\n---\n\n{% include test.html %}\n<unknown a="b">내용</unknown>\n';
  await fs.writeFile(path.join(root, "_posts/2026-12-07-old.md"), raw);
  const p = await store.read("_posts/2026-12-07-old.md");
  p.meta.title = "수정";
  const saved = await store.save(p);
  assert.equal(saved.body, parsePost(raw).body);
  assert.equal(saved.meta.custom, "yes");
  await assert.rejects(() => store.save(p), /변경/);
});
test("이미지 실제 저장, 고유 이름, 비공개 보관, 경로 검증", async (t) => {
  const { root, store } = await fixture(t);
  const a = await store.upload(png),
    b = await store.upload(png);
  assert.notEqual(a.url, b.url);
  assert.deepEqual(await fs.readFile(path.join(root, a.url)), png);
  await assert.rejects(() => store.upload(Buffer.from("<svg>")), /이미지/);
  await assert.rejects(() => safe(root, "../outside"), /경로/);
  await assert.rejects(() => safe(root, "C:/outside"), /경로/);
  await assert.rejects(
    () => store.save(article('<img src="data:image/png;base64,abc">')),
    /Base64/,
  );
  const draft = await store.save({ ...article(), visibility: "private" });
  assert.ok(draft.id);
  assert.equal((await fs.readdir(path.join(root, "_posts"))).length, 0);
  assert.equal((await store.list()).length, 1);
});
test("공개 저장, 백업 삭제, 새 파일명", async (t) => {
  const { store, root } = await fixture(t);
  const p = await store.save(article());
  assert.match(p.file, /^_posts\/2026-12-07-/);
  assert.equal(p.meta.tags[0], "태그");
  await store.remove(p);
  assert.equal((await fs.readdir(path.join(root, "_posts"))).length, 0);
  assert.equal(
    (await fs.readdir(path.join(root, "editor/.local/backups"))).length,
    1,
  );
});
test("로컬 HTTP 토큰, Origin, 업로드 및 목록 API", async (t) => {
  const { root } = await fixture(t);
  const app = await createApp(root);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.on("listening", r));
  t.after(() => new Promise((r) => server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const session = await (await fetch(base + "/api/session")).json();
  assert.equal((await fetch(base + "/api/posts")).status, 403);
  assert.equal(
    (
      await fetch(base + "/api/session", {
        headers: { Origin: "https://evil.invalid" },
      })
    ).status,
    403,
  );
  const headers = { "X-Editor-Token": session.token };
  const res = await fetch(base + "/api/image", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/octet-stream" },
    body: png,
  });
  assert.equal(res.status, 200);
  const img = await res.json();
  assert.deepEqual(
    Buffer.from(await (await fetch(base + img.url)).arrayBuffer()),
    png,
  );
  assert.equal((await fetch(base + "/api/posts", { headers })).status, 200);
});

test('공개 이미지 저장은 임시 폴더에서 복사하며 gitignore를 변경하지 않음', async t => {
  const {root,store}=await fixture(t);
  const ignore=await fs.readFile(path.join(root,'.gitignore'),'utf8');
  const image=await store.upload(png);
  assert.ok(image.url.includes('/.drafts/'));
  const saved=await store.save(article(`![그림](${image.url})`));
  assert.ok(!saved.body.includes('/.drafts/'));
  assert.deepEqual(await fs.readFile(path.join(root,image.url.replace('/.drafts/','/'))),png);
  assert.equal(await fs.readFile(path.join(root,'.gitignore'),'utf8'),ignore);
});
