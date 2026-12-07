import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID, createHash } from "node:crypto";
import YAML from "yaml";
export const hash = (x) => createHash("sha256").update(x).digest("hex");
export async function safe(root, relative) {
  if (
    typeof relative !== "string" ||
    relative.includes("\\") ||
    relative.includes(":") ||
    relative.split("/").some((x) => x === ".." || x === "")
  )
    throw Error("잘못된 파일 경로");
  const base = await fs.realpath(root);
  const target = path.resolve(base, relative);
  if (!target.startsWith(base + path.sep)) throw Error("프로젝트 외부 경로");
  let cursor = base;
  for (const part of relative.split("/")) {
    cursor = path.join(cursor, part);
    try {
      if ((await fs.lstat(cursor)).isSymbolicLink())
        throw Error("심볼릭 링크는 허용하지 않습니다");
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }
  return target;
}
export async function atomic(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = file + "." + randomUUID() + ".tmp";
  await fs.writeFile(temp, data);
  await fs.rename(temp, file);
}
export function parsePost(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) throw Error("Front Matter가 없습니다");
  return {
    meta: YAML.parse(m[1]) || {},
    body: raw.slice(m[0].length),
    front: m[1],
  };
}
export function serialize(post) {
  const doc = YAML.parseDocument(post.front || "");
  for (const key of ["title", "date", "categories", "subcategory", "tags"]) {
    if (post.meta[key] !== undefined) doc.set(key, post.meta[key]);
  }
  doc.delete("published");
  return "---\n" + doc.toString() + "---\n" + post.body;
}
export class Store {
  constructor(root) {
    this.root = root;
  }
  async init() {
    for (const d of [
      "editor/.local/drafts",
      "editor/.local/backups",
      "assets/images/posts",
      "assets/images/posts/.drafts",
    ])
      await fs.mkdir(await safe(this.root, d), { recursive: true });
  }
  async read(file) {
    if (!/^_posts\/[^/]+\.md$/.test(file))
      throw Error("게시글 경로만 허용됩니다");
    const raw = await fs.readFile(await safe(this.root, file), "utf8");
    return {
      ...parsePost(raw),
      file,
      revision: hash(raw),
      visibility: "public",
    };
  }
  async list() {
    const posts = [];
    for (const name of await fs.readdir(await safe(this.root, "_posts")))
      if (name.endsWith(".md")) {
        try {
          posts.push(await this.read("_posts/" + name));
        } catch {}
      }
    const dir = await safe(this.root, "editor/.local/drafts");
    for (const name of await fs.readdir(dir))
      if (name.endsWith(".json"))
        posts.push(JSON.parse(await fs.readFile(path.join(dir, name), "utf8")));
    return posts;
  }
  async draft(post) {
    const id = /^[a-f0-9-]{36}$/.test(post.id || "") ? post.id : randomUUID();
    const result = {
      ...post,
      id,
      savedAt: new Date().toISOString(),
      draft: true,
    };
    await atomic(
      await safe(this.root, `editor/.local/drafts/${id}.json`),
      JSON.stringify(result),
    );
    return result;
  }
  async save(post) {
    if (post.visibility !== "public") {
      if (post.file)
        throw Error(
          "기존 공개 글은 먼저 삭제 후 비공개 사본으로 저장하세요. Git 기록의 공개 내용은 남습니다.",
        );
      return this.draft(post);
    }
    if (
      !post.meta?.title?.trim() ||
      !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} [+-]\d{4}$/.test(post.meta.date)
    )
      throw Error("제목과 올바른 날짜가 필요합니다");
    if (/(?:src\s*=\s*["']?data:|!\[[^\]]*\]\(data:)/i.test(post.body))
      throw Error("Base64 이미지 대신 이미지 업로드를 사용하세요");
    const file =
      post.file ||
      `_posts/${post.meta.date.slice(0, 10)}-${
        post.meta.title
          .normalize("NFKC")
          .replace(/[^\p{L}\p{N}]+/gu, "-")
          .slice(0, 70) || "post"
      }-${randomUUID().slice(0, 8)}.md`;
    if (!/^_posts\/\d{4}-\d{2}-\d{2}-[^/]+\.md$/.test(file))
      throw Error("잘못된 게시글 파일명");
    const target = await safe(this.root, file);
    if (post.file) {
      const current = await this.read(file);
      if (current.revision !== post.revision)
        throw Error("외부에서 변경된 글입니다. 다시 불러오세요");
      await atomic(
        await safe(
          this.root,
          `editor/.local/backups/${Date.now()}-${randomUUID()}.md`,
        ),
        await fs.readFile(target),
      );
    }
    const body = await this.publishImages(post.body);
    await atomic(target, serialize({ ...post, body }));
    return this.read(file);
  }
  async publishImages(body) {
    const images = [...new Set(body.match(/assets\/images\/posts\/\.drafts\/editor-[a-f0-9-]+\.(?:png|jpg|gif|webp)\b/g) || [])];
    for (const source of images) {
      const destination = source.replace('/.drafts/', '/');
      await atomic(await safe(this.root, destination), await fs.readFile(await safe(this.root, source)));
      body = body.replaceAll(source, destination);
    }
    return body;
  }
  async remove(post) {
    if (post.file) {
      const current = await this.read(post.file);
      if (current.revision !== post.revision)
        throw Error("파일이 변경되었습니다");
      await atomic(
        await safe(this.root, `editor/.local/backups/${randomUUID()}.md`),
        await fs.readFile(await safe(this.root, post.file)),
      );
      await fs.unlink(await safe(this.root, post.file));
    } else if (/^[a-f0-9-]{36}$/.test(post.id || ""))
      await fs.unlink(
        await safe(this.root, `editor/.local/drafts/${post.id}.json`),
      );
  }
  async upload(buffer) {
    let ext;
    if (
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    )
      ext = "png";
    else if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255)
      ext = "jpg";
    else if (/^GIF8[79]a/.test(buffer.toString("ascii", 0, 6))) ext = "gif";
    else if (
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    )
      ext = "webp";
    else throw Error("PNG, JPEG, GIF, WebP 이미지 파일만 지원합니다");
    const name = `editor-${randomUUID()}.${ext}`;
    await atomic(await safe(this.root, "assets/images/posts/.drafts/" + name), buffer);
    return { url: "/assets/images/posts/.drafts/" + name };
  }
}
