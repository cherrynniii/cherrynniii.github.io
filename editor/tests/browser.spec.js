import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../server/index.js";
const project = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
let png =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=";
let root, server, url;
test("제목의 굵게 상태는 커서 이동과 단축키에 따라 표시된다", async ({ page }) => {
  page.on("dialog", d => d.accept());
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page.locator("#mode").click();
  await page.locator("#markdown").fill("## 보통 제목\n\n## **굵은 제목**");
  await page.locator("#mode").click();
  const headings = page.locator(".tiptap h2");
  const bold = page.getByRole("button", { name: "굵게", exact: true });
  await headings.first().click();
  await expect(bold).toHaveAttribute("aria-pressed", "false");
  await expect(headings.first()).toHaveCSS("font-weight", "400");
  await expect(page.getByLabel("제목 크기")).toHaveValue("2");
  await headings.last().click();
  await expect(bold).toHaveAttribute("aria-pressed", "true");
  await expect(headings.last().locator("strong")).toHaveCSS("font-weight", "700");
  await page.keyboard.press("Control+b");
  await expect(bold).toHaveAttribute("aria-pressed", "false");
});

test("분할 화면은 양방향 스크롤과 갱신 후 위치를 유지한다", async ({ page }) => {
  page.on("dialog", d => d.accept());
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page.locator("#mode").click();
  await page.locator("#markdown").fill(Array.from({ length: 100 }, (_, i) => `## 제목 ${i}\n\n본문 ${i}`).join("\n\n"));
  await page.locator("#layout").selectOption("split");
  const preview = page.frameLocator("#preview").locator("html");
  const ratio = el => el.scrollTop / (el.scrollHeight - el.clientHeight);
  await expect(preview.locator("h2")).toHaveCount(100);
  await page.locator("#markdown").evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) * .5; });
  await expect.poll(() => preview.evaluate(ratio)).toBeCloseTo(.5, 2);
  await preview.evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) * .75; });
  await expect.poll(() => page.locator("#markdown").evaluate(ratio)).toBeCloseTo(.75, 2);
  await page.locator("#title").fill("위치 유지");
  await expect.poll(() => preview.evaluate(ratio)).toBeCloseTo(.75, 2);
  await page.locator("#mode").click();
  await expect(page.locator(".tiptap")).toBeVisible();
  await page.locator("#writing").evaluate(el => { el.scrollTop = (el.scrollHeight - el.clientHeight) * .4; });
  await expect.poll(() => preview.evaluate(ratio)).toBeCloseTo(.4, 2);
  await page.locator("#device").selectOption("mobile");
  await expect.poll(() => preview.evaluate(ratio)).toBeCloseTo(.4, 2);
});
test.beforeAll(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), "editor-browser-"));
  await fs.mkdir(path.join(root, "_posts"));
  await fs.mkdir(path.join(root, "assets/css"), { recursive: true });
  await fs.cp(
    path.join(project, "editor/dist"),
    path.join(root, "editor/dist"),
    { recursive: true },
  );
  await fs.copyFile(
    path.join(project, "assets/css/butterfolder.css"),
    path.join(root, "assets/css/butterfolder.css"),
  );
  await fs.writeFile(path.join(root, "_config.yml"), "baseurl: /my-blog\n");
  await fs.writeFile(
    path.join(root, "_posts/2026-12-07-existing.md"),
    "---\ntitle: 원문 보존 테스트\ndate: 2026-12-07 12:00:00 +0900\ncategories: [CS]\ntags: [기존]\ncustom: keep\n---\n\n<unknown-widget>보존</unknown-widget>\n{% include sample.html %}\n",
  );
  const app = await createApp(root);
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.on("listening", r));
  url = `http://127.0.0.1:${server.address().port}`;
});
test("표 셀 배경색과 간격은 모드 전환 및 미리보기에서도 유지된다", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page.locator("#new").click();
  await page.locator(".tiptap").click();
  await page.getByRole("button", { name: "표 삽입", exact: true }).click();
  const cell = page.locator(".tiptap th").first();
  await cell.click();
  await page.keyboard.type("제목");
  await page.getByLabel("셀 배경 색 선택", { exact: true }).fill("#008000");
  await page.getByRole("button", { name: "셀 배경 적용", exact: true }).click();
  await expect(cell).toHaveCSS("background-color", "rgb(0, 128, 0)");
  await expect(cell.locator("p")).toHaveCSS("margin-top", "0px");
  await page.locator("#mode").click();
  await expect(page.locator("#markdown")).toHaveValue(/background-color: rgb\(0, 128, 0\)/);
  await page.locator("#mode").click();
  await expect(cell).toHaveCSS("background-color", "rgb(0, 128, 0)");
  await page.locator("#layout").selectOption("split");
  const previewCell = page.frameLocator("#preview").locator("th").first();
  await expect(previewCell).toHaveCSS("background-color", "rgb(0, 128, 0)");
  await expect(previewCell).toHaveCSS("border-top-width", "1px");
  await expect(previewCell.locator("p")).toHaveCSS("margin-top", "0px");
  await cell.click();
  await page.getByRole("button", { name: "셀 배경 지우기", exact: true }).click();
  await expect(cell).toHaveCSS("background-color", "rgb(238, 241, 235)");
});

test("표 열 경계 드래그와 너비 저장", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page.locator("#new").click();
  await page.locator(".tiptap").click();
  await page.getByRole("button", { name: "표 삽입", exact: true }).click();
  const cell = page.locator(".tiptap th").first();
  const box = await cell.boundingBox();
  await page.mouse.move(box.x + box.width - 1, box.y + box.height / 2);
  await expect(page.locator(".column-resize-handle").first()).toBeVisible();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 70, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  const width = await cell.getAttribute("colwidth");
  expect(Number(width)).toBeGreaterThan(box.width + 40);
  await page.locator("#mode").click();
  await expect(page.locator("#markdown")).toHaveValue(new RegExp(`colwidth="${width}"`));
  await page.locator("#mode").click();
  await expect(cell).toHaveAttribute("colwidth", width);
  await page.locator("#layout").selectOption("split");
  const previewCol = page.frameLocator("#preview").locator("col").first();
  await expect(previewCol).toHaveAttribute("style", `width: ${width}px;`);
  const renderedWidth = await previewCol.evaluate((el) => parseFloat(getComputedStyle(el).width));
  expect(Math.abs(renderedWidth - Number(width))).toBeLessThanOrEqual(2);
});

test("사진 너비 버튼과 직접 입력, 실행 취소, 저장 후 복구", async ({ page }) => {
  page.on("dialog", (dialog) => dialog.accept());
  await page.route("**/sample.png", (route) => route.fulfill({ contentType: "image/png", body: Buffer.from(png, "base64") }));
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  const width = page.getByLabel("사진 너비", { exact: true });
  await expect(width).toBeDisabled();
  await page.locator("#title").fill("사진 크기 테스트");
  await page.locator("#visibility").selectOption("private");
  await page.locator("#mode").click();
  await page.locator("#markdown").fill('<figure><img src="/sample.png" alt="사진"><figcaption>캡션</figcaption></figure>\n\n본문');
  await page.locator("#mode").click();
  const img = page.locator(".tiptap img");
  await img.click();
  await expect(width).toHaveValue("100%");
  const before = await img.boundingBox();
  const handle = page.getByRole("button", { name: "사진 크기 드래그 조절", exact: true });
  await handle.scrollIntoViewIfNeeded();
  const grip = await handle.boundingBox();
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 - 80, grip.y + grip.height / 2, { steps: 8 });
  await page.mouse.up();
  const after = await img.boundingBox();
  expect(after.width).toBeLessThan(before.width - 100);
  expect(Math.abs(after.width / after.height - before.width / before.height)).toBeLessThan(0.02);
  await page.getByRole("button", { name: "실행 취소", exact: true }).click();
  await img.click();
  await expect(width).toHaveValue("100%");
  await page.getByRole("button", { name: "50%", exact: true }).click();
  await expect(page.locator(".image-frame")).toHaveAttribute("style", /width: 50%/);
  await page.getByRole("button", { name: "실행 취소", exact: true }).click();
  await img.click();
  await expect(width).toHaveValue("100%");
  await width.fill("0px");
  await width.press("Enter");
  await expect(page.locator(".image-frame")).toHaveAttribute("style", /width: 100%/);
  expect(await width.evaluate((el) => el.validity.valid)).toBe(false);
  await width.fill("320px");
  await page.locator(".image-size").getByRole("button", { name: "적용", exact: true }).click();
  await expect(page.locator(".image-frame")).toHaveAttribute("style", /width: 320px/);
  await page.locator("#mode").click();
  await expect(page.locator("#markdown")).toHaveValue(/width: 320px/);
  await page.locator("#mode").click();
  await expect(page.locator(".image-frame")).toHaveAttribute("style", /width: 320px/);
  await page.locator("#save").click();
  await expect(page.locator("#status")).toContainText("비공개 원고 저장 완료");
  await page.reload();
  await page.getByRole("button", { name: "[임시/비공개] 사진 크기 테스트", exact: true }).click();
  await page.locator("#mode").click();
  await expect(page.locator(".image-frame")).toHaveAttribute("style", /width: 320px/);
  await page.locator("#layout").selectOption("split");
  await expect(page.frameLocator("#preview").locator("img")).toHaveAttribute("style", /width: 320px/);
  await page.locator(".tiptap p").last().click();
  await expect(width).toBeDisabled();
});

test.afterAll(async () => {
  await new Promise((r) => server.close(r));
  await fs.rm(root, { recursive: true, force: true });
});
test("브라우저: 글 수정, WYSIWYG, 실제 Ctrl+V, 업로드/드롭, Markdown과 미리보기", async ({
  page,
  context,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page
    .getByRole("button", { name: "원문 보존 테스트", exact: true })
    .click();
  await expect(page.locator("#markdown")).toBeVisible();
  const source = await page.locator("#markdown").inputValue();
  await page.locator("#title").fill("제목만 수정");
  await page.locator("#save").click();
  await expect(page.locator("#status")).toContainText("Markdown 저장 완료");
  const raw = await fs.readFile(
    path.join(root, "_posts/2026-12-07-existing.md"),
    "utf8",
  );
  expect(raw).toContain(source);
  expect(raw).toContain("custom: keep");
  await page.locator("#new").click();
  await page.locator("#title").fill("브라우저 테스트");
  await page.locator("#categories").fill("개발");
  await page.locator("#tags").fill("에디터, 테스트");
  const visual = page.locator(".tiptap");
  await visual.click();
  await page.getByRole("button", { name: "굵게", exact: true }).click();
  await page.keyboard.type("굵은 글자");
  await expect(visual.locator("strong")).toHaveText("굵은 글자");
  await page.getByRole("button", { name: "굵게", exact: true }).click();
  await page.keyboard.press("Enter");
  png = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    canvas.getContext("2d").fillRect(0, 0, 32, 32);
    const blob = await new Promise((r) => canvas.toBlob(r));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return canvas.toDataURL().split(",")[1];
  });
  await visual.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Control+v");
  await expect(visual.locator("img")).toHaveCount(1);
  await page
    .locator("#file")
    .setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
  await expect(visual.locator("img")).toHaveCount(2);
  await visual.evaluate((el, data) => {
    const transfer = new DataTransfer();
    transfer.items.add(
      new File(
        [Uint8Array.from(atob(data), (x) => x.charCodeAt(0))],
        "drop.png",
        { type: "image/png" },
      ),
    );
    el.dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        dataTransfer: transfer,
        clientX: el.getBoundingClientRect().x + 20,
        clientY: el.getBoundingClientRect().y + 20,
      }),
    );
  }, png);
  await expect(visual.locator("img")).toHaveCount(3);
  await page.locator("#mode").click();
  await expect(page.locator("#markdown")).toBeVisible();
  const markdown = await page.locator("#markdown").inputValue();
  expect(markdown).toContain("**굵은 글자**");
  expect(markdown).toContain("relative_url");
  expect(markdown).not.toContain("data:image");
  await page.locator("#layout").selectOption("split");
  await expect(page.frameLocator("#preview").locator(".prose img")).toHaveCount(
    3,
  );
  const ok = await page
    .frameLocator("#preview")
    .locator(".prose img")
    .first()
    .evaluate((img) => img.complete && img.naturalWidth > 0);
  expect(ok).toBe(true);
  await page.locator("#device").selectOption("mobile");
  await expect(page.locator("#preview")).toHaveCSS("width", "390px");
  await page.locator("#save").click();
  await expect(page.locator("#status")).toContainText("Markdown 저장 완료");
  expect(
    (await fs.readdir(path.join(root, "assets/images/posts"))).filter((name) => name.endsWith(".png")).length,
  ).toBe(3);
  await fs.mkdir(path.join(project, "editor/.local"), { recursive: true });
  await page.screenshot({
    path: path.join(project, "editor/.local/browser-test.png"),
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("서식 왕복 보존, 이미지 설정, 표 편집, 비공개 자동 저장과 복구", async ({
  page,
}) => {
  let answers = [];
  page.on("dialog", (d) => d.accept(answers.shift()));
  await page.goto(url);
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page.locator("#title").fill("서식과 복구");
  await page.locator("#visibility").selectOption("private");
  await page.locator("#mode").click();
  await page
    .locator("#markdown")
    .fill(
      '## 제목 2\n\n<span style="color: #006DD7">파란색</span> <mark style="background-color: #FFF2CC">배경</mark> <u>밑줄</u> **굵게** *기울임* ~~취소선~~ `코드`\n\n```python\nprint(1)\n```\n\n| A | B |\n| --- | --- |\n| C | D |\n',
    );
  await page.locator("#markdown").dispatchEvent("input");
  await page.locator("#mode").click();
  const visual = page.locator(".tiptap");
  await expect(visual.locator("h2")).toHaveText("제목 2");
  await expect(visual.locator("u")).toHaveText("밑줄");
  await expect(visual.locator("mark")).toHaveCSS(
    "background-color",
    "rgb(255, 242, 204)",
  );
  await expect(visual.locator("span[style]")).toHaveCSS(
    "color",
    "rgb(0, 109, 215)",
  );
  await expect(visual.locator("pre code")).toHaveClass("language-python");
  await visual.locator("td").first().click();
  await page.getByRole("button", { name: "행 추가", exact: true }).click();
  await expect(visual.locator("tr")).toHaveCount(3);
  await page.getByRole("button", { name: "열 추가", exact: true }).click();
  await expect(visual.locator("tr").last().locator("td")).toHaveCount(3);
  await page.keyboard.press("Control+End");
  await page
    .locator("#file")
    .setInputFiles({
      name: "format.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
  await expect(visual.locator("img")).toHaveCount(1);
  await visual.locator("img").click();
  answers = ["50%", "right", "대체 텍스트", "이미지 캡션"];
  await page.getByRole("button", { name: "이미지 설정", exact: true }).click();
  await expect(visual.locator("img")).toHaveAttribute("alt", "대체 텍스트");
  await expect(visual.locator("figure")).toHaveCSS("text-align", "right");
  await expect(visual.locator("figcaption")).toHaveText("이미지 캡션");
  await page.locator("#mode").click();
  const result = await page.locator("#markdown").inputValue();
  expect(result).toContain("<u>밑줄</u>");
  expect(result).toContain("color: rgb(0, 109, 215)");
  expect(result).toContain("```python");
  expect(result).toContain("width: 50%");
  await expect(page.locator("#status")).toContainText("로컬 임시 저장 완료", {
    timeout: 20000,
  });
  await page.reload();
  await expect(page.locator("#status")).toContainText("준비 완료");
  await page
    .getByRole("button", { name: "[임시/비공개] 서식과 복구", exact: true })
    .click();
  await expect(page.locator("#markdown")).toHaveValue(result);
  await expect(page.locator("#visibility")).toHaveValue("private");
  await page.locator("#save").click();
  await expect(page.locator("#status")).toContainText("비공개 원고 저장 완료");
  const files = await fs.readdir(path.join(root, "_posts"));
  for (const file of files)
    expect(
      await fs.readFile(path.join(root, "_posts", file), "utf8"),
    ).not.toContain("title: 서식과 복구");
});

test('일반 Enter와 현재 줄 제목 적용', async ({page}) => {
  page.on('dialog', d => d.accept());
  await page.goto(url);
  await expect(page.locator('#status')).toContainText('준비 완료');
  const content=page.locator('.tiptap');
  await content.click();
  await page.keyboard.type('first');
  await page.keyboard.press('Enter');
  await page.keyboard.type('second');
  await expect(content.locator('p')).toHaveCount(2);
  await expect(content.locator('p').first()).toHaveCSS('margin-bottom','0px');
  await page.getByLabel('제목 크기').selectOption('2');
  await expect(content.locator('h2')).toHaveText('second');
  await expect(content.locator('p')).toHaveText('first');
  await content.locator('h2').click();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('third');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('fourth');
  await page.locator('#mode').click();
  const markdown=await page.locator('#markdown').inputValue();
  expect(markdown).toContain('## second');
  expect(markdown).not.toContain('## <br>');
  expect(markdown).not.toContain('<p');
  expect(markdown).toContain('third<br>\n<br>\nfourth');
  await page.locator('#mode').click();
  await expect(content.locator('h2')).toHaveText('second');
  await expect(content.locator('p')).toHaveCount(4);
});
