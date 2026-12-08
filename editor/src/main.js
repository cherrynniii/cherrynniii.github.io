import { Editor, Extension, Node, mergeAttributes } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import { md, toMarkdown, toEditorHTML, localImages, portableImages } from "./format.js";
import "./style.css";
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let session,
  post = {},
  posts = [],
  dirty = false,
  mode = "visual",
  loading = false,
  version = 0,
  documentId = 0;
const Image = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  addNodeView() {
    return ({ node, editor, getPos }) => {
      let current = node;
      let drag = null;
      const dom = document.createElement("figure");
      const frame = document.createElement("span");
      frame.className = "image-frame";
      const img = document.createElement("img");
      const handle = document.createElement("button");
      handle.type = "button";
      handle.className = "image-resize";
      handle.setAttribute("aria-label", "사진 크기 드래그 조절");
      handle.title = "드래그하여 사진 크기 조절 (비율 유지)";
      handle.contentEditable = "false";
      const caption = document.createElement("figcaption");
      frame.append(img, handle);
      dom.append(frame, caption);
      function render() {
        dom.style.cssText = `text-align:${current.attrs.align};margin:1em 0`;
        frame.style.width = current.attrs.width;
        img.src = current.attrs.src;
        img.alt = current.attrs.alt;
        img.style.cssText = `width:100%;max-width:100%;height:auto`;
        caption.textContent = current.attrs.caption;
      }
      handle.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const pos = getPos();
        if (typeof pos !== "number") return;
        editor.commands.setNodeSelection(pos);
        editor.view.dispatch(closeHistory(editor.state.tr));
        drag = { x: event.clientX, width: frame.getBoundingClientRect().width,
          max: dom.clientWidth, id: event.pointerId };
        handle.setPointerCapture(event.pointerId);
      });
      handle.addEventListener("pointermove", (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        const factor = current.attrs.align === "center" ? 2 : current.attrs.align === "right" ? -1 : 1;
        const width = Math.min(drag.max, Math.max(24, drag.width + (event.clientX - drag.x) * factor));
        frame.style.width = `${Math.round(width)}px`;
      });
      function finish(event) {
        if (!drag || event.pointerId !== drag.id) return;
        const width = frame.style.width;
        drag = null;
        if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
        const pos = getPos();
        if (event.type === "pointerup" && typeof pos === "number") {
          editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, undefined, { ...current.attrs, width }));
        } else render();
      }
      handle.addEventListener("pointerup", finish);
      handle.addEventListener("pointercancel", finish);
      handle.addEventListener("lostpointercapture", finish);
      render();
      return {
        dom,
        update(next) {
          if (next.type !== current.type) return false;
          current = next;
          if (!drag) render();
          return true;
        },
        selectNode() { dom.classList.add("ProseMirror-selectednode"); },
        deselectNode() { dom.classList.remove("ProseMirror-selectednode"); },
        stopEvent: (event) => handle.contains(event.target),
        ignoreMutation: () => true,
      };
    };
  },
  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      caption: { default: "" },
      width: { default: "100%" },
      align: { default: "center" },
    };
  },
  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (el) => ({
          src: el.querySelector("img")?.getAttribute("src"),
          alt: el.querySelector("img")?.alt || "",
          caption: el.querySelector("figcaption")?.textContent || "",
          width: el.querySelector("img")?.style.width || "100%",
          align: el.style.textAlign || "center",
        }),
      },
      {
        tag: "img",
        getAttrs: (el) => ({
          src: el.getAttribute("src"),
          alt: el.alt,
          width: el.style.width || "100%",
        }),
      },
    ];
  },
  renderHTML({ HTMLAttributes: a }) {
    return [
      "figure",
      { style: `text-align:${a.align};margin:1em 0` },
      [
        "img",
        {
          src: a.src,
          alt: a.alt,
          style: `width:${a.width};max-width:100%;height:auto`,
        },
      ],
      ["figcaption", {}, a.caption],
    ];
  },
});
$("#app").innerHTML =
  `<header><strong>블로그 글쓰기</strong><nav><button id="new">새 글</button><button id="draft">임시 저장</button><button id="save" class="primary">확인</button></nav></header><div class="shell"><aside><input id="search" placeholder="제목 · 카테고리 · 태그 검색" aria-label="게시글 검색"><div id="list"></div></aside><main><section class="metadata"><input id="title" placeholder="제목을 입력하세요" aria-label="제목"><div class="fields"><label>작성 일시<input id="date" type="datetime-local" step="1"></label><label>카테고리<input id="categories" list="category-options" placeholder="쉼표로 구분"></label><label>서브 카테고리<input id="subcategory" list="sub-options"></label><label>태그<input id="tags" list="tag-options" placeholder="쉼표로 구분"></label><label>공개 여부<select id="visibility"><option value="public">공개</option><option value="private">비공개 (로컬)</option></select></label></div><datalist id="category-options"></datalist><datalist id="tag-options"></datalist><datalist id="sub-options"></datalist></section><div class="viewbar"><button id="mode">Markdown 모드</button><select id="layout" aria-label="화면 구성"><option value="edit">편집</option><option value="split">편집 + 미리보기</option><option value="preview">미리보기</option></select><select id="device" aria-label="미리보기 기기"><option value="pc">PC</option><option value="mobile">모바일</option></select><button id="delete">글 삭제</button></div><div id="toolbar"></div><div id="workspace" data-layout="edit"><div id="writing"><div id="visual"></div><textarea id="markdown" aria-label="Markdown 원문" hidden spellcheck="false"></textarea></div><div id="preview-wrap"><iframe id="preview" title="게시글 미리보기" sandbox="allow-same-origin"></iframe></div></div><p id="notice">기존 글은 원문 보존을 위해 Markdown 모드로 열립니다. 미리보기는 블로그 CSS를 사용하는 근사 렌더링이며 Liquid 플러그인은 실행하지 않습니다.</p><output id="status" role="status">준비 중</output></main></div><input id="file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple hidden>`;
const status = (x) => ($("#status").textContent = x);
async function api(url, data, raw = false) {
  const r = await fetch("/api/" + url, {
    method: data === undefined ? "GET" : "POST",
    headers: {
      "X-Editor-Token": session.token,
      ...(data === undefined
        ? {}
        : {
            "Content-Type": raw
              ? "application/octet-stream"
              : "application/json",
          }),
    },
    body: data === undefined ? undefined : raw ? data : JSON.stringify(data),
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error);
  return v;
}
const run =
  (fn) =>
  async (...args) => {
    try {
      await fn(...args);
    } catch (e) {
      status(e.message);
      alert(e.message);
    }
  };
function changed() {
  if (loading) return;
  dirty = true;
  version++;
  status("저장하지 않은 변경");
  preview();
}
const editor = new Editor({
  element: $("#visual"),
  extensions: [
    StarterKit.configure({ link: { openOnClick: false }, trailingNode: false }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TableKit.configure({ table: { resizable: true, cellMinWidth: 60 } }),
    Extension.create({
      name: "cellBackground",
      addGlobalAttributes() {
        return [{
          types: ["tableCell", "tableHeader"],
          attributes: {
            backgroundColor: {
              default: null,
              parseHTML: (element) => element.style.backgroundColor || null,
              renderHTML: (attributes) => attributes.backgroundColor
                ? { style: `background-color: ${attributes.backgroundColor}` }
                : {},
            },
          },
        }];
      },
    }),
    Image,
  ],
  content: "",
  onUpdate: changed,
  editorProps: {
    handlePaste(view, e) {
      const files = [...e.clipboardData.files].filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length) {
        e.preventDefault();
        run(() => upload(files))();
        return true;
      }
      if (
        /<img[^>]+src=["']data:/i.test(e.clipboardData.getData("text/html"))
      ) {
        status("Base64 이미지는 파일로 선택해 주세요");
        return true;
      }
      return false;
    },
    handleDrop(view, e) {
      if (e.dataTransfer.files.length) {
        e.preventDefault();
        const pos = view.posAtCoords({ left: e.clientX, top: e.clientY });
        if (pos) editor.commands.setTextSelection(pos.pos);
        run(() => upload([...e.dataTransfer.files]))();
        return true;
      }
      return false;
    },
  },
});
const toolbar = $("#toolbar");
function button(label, fn) {
  const b = document.createElement("button");
  b.textContent = label;
  b.type = "button";
  b.onmousedown = (e) => e.preventDefault();
  b.onclick = run(fn);
  toolbar.append(b);
  return b;
}
const heading = document.createElement("select");
heading.setAttribute("aria-label", "제목 크기");
heading.innerHTML =
  '<option value="0">본문</option>' +
  [1, 2, 3, 4, 5, 6]
    .map((n) => `<option value="${n}">제목 ${n}</option>`)
    .join("");
heading.onchange = () =>
  heading.value === "0"
    ? editor.chain().focus().setParagraph().run()
    : editor.chain().focus().toggleHeading({ level: +heading.value }).run();
toolbar.append(heading);
for (const [label, cmd] of [
  ["굵게", "toggleBold"],
  ["기울임", "toggleItalic"],
  ["밑줄", "toggleUnderline"],
  ["취소선", "toggleStrike"],
  ["인용", "toggleBlockquote"],
  ["구분선", "setHorizontalRule"],
  ["글머리 목록", "toggleBulletList"],
  ["번호 목록", "toggleOrderedList"],
  ["인라인 코드", "toggleCode"],
  ["코드 블록", "toggleCodeBlock"],
  ["실행 취소", "undo"],
  ["다시 실행", "redo"],
])
  {
    const b = button(label, () => editor.chain().focus()[cmd]().run());
    if (cmd === "toggleBold") {
      const syncBold = () => {
        const active = editor.isActive("bold");
        b.setAttribute("aria-pressed", String(active));
        b.title = active ? "굵게 적용됨 (Ctrl+B로 해제)" : "굵게 적용 (Ctrl+B)";
      };
      editor.on("transaction", syncBold);
      syncBold();
    }
  }
editor.on("transaction", () => {
  heading.value = String(editor.getAttributes("heading").level || 0);
});
for (const color of ["#006DD7", "#EE2323", "#F89009"])
  button("● " + color, () => editor.chain().focus().setColor(color).run());
for (const [label, fn, initial] of [
  ["글자색", (c) => editor.chain().focus().setColor(c).run(), "#006dd7"],
  ["셀 배경", (c) => editor.chain().focus().setCellAttribute("backgroundColor", c).run(), "#eeeeee"],
  [
    "형광펜",
    (c) => editor.chain().focus().setHighlight({ color: c }).run(),
    "#fff2cc",
  ],
]) {
  const l = document.createElement("label");
  l.textContent = label + " 색";
  const input = document.createElement("input");
  input.type = "color";
  input.value = initial;
  input.setAttribute("aria-label", label + " 색 선택");
  input.title = "색을 고른 다음 '" + label + " 적용'을 누르세요";
  l.append(input);
  toolbar.append(l);
  button(label + " 적용", () => fn(input.value));
}
button("형광펜 지우기", () => editor.chain().focus().unsetHighlight().run());
button("셀 배경 지우기", () => editor.chain().focus().setCellAttribute("backgroundColor", null).run());
button("색상 해제", () =>
  editor.chain().focus().unsetColor().unsetHighlight().run(),
);
button("링크", () => {
  const href = prompt(
    "링크 주소 (비우면 해제)",
    editor.getAttributes("link").href || "https://",
  );
  if (href === null) return;
  if (!href) return editor.chain().focus().unsetLink().run();
  if (!/^(https?:\/\/|mailto:|\/|#)/i.test(href))
    throw Error("http(s), mailto 또는 내부 링크를 입력하세요");
  editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
});
const lang = document.createElement("select");
lang.setAttribute("aria-label", "코드 언어");
lang.innerHTML = [
  "plaintext",
  "javascript",
  "typescript",
  "python",
  "java",
  "sql",
  "bash",
  "html",
  "css",
  "json",
  "cpp",
  "csharp",
  "ruby",
  "go",
  "rust",
]
  .map((x) => `<option>${x}</option>`)
  .join("");
lang.onchange = () =>
  editor
    .chain()
    .focus()
    .updateAttributes("codeBlock", { language: lang.value })
    .run();
toolbar.append(lang);
button("표 삽입", () =>
  editor
    .chain()
    .focus()
    .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
    .run(),
);
for (const [label, cmd] of [
  ["행 추가", "addRowAfter"],
  ["열 추가", "addColumnAfter"],
  ["행 삭제", "deleteRow"],
  ["열 삭제", "deleteColumn"],
  ["셀 병합", "mergeCells"],
  ["셀 나누기", "splitCell"],
  ["표 삭제", "deleteTable"],
])
  button(label, () => editor.chain().focus()[cmd]().run());
button("이미지 삽입", () => $("#file").click());
const imageSize = document.createElement("fieldset");
imageSize.className = "image-size";
imageSize.innerHTML = `<legend>사진 크기</legend><label>너비 <input aria-label="사진 너비" placeholder="70% 또는 480px" size="14"></label><button type="button" data-width="custom">적용</button>${[25, 50, 75, 100].map((n) => `<button type="button" data-width="${n}%">${n}%</button>`).join("")}<span>사진을 먼저 클릭하세요</span>`;
toolbar.append(imageSize);
const imageWidth = imageSize.querySelector("input");
function validImageWidth(value) {
  return /^(\d+(\.\d+)?)(%|px)$/.test(value) &&
    Number.parseFloat(value) > 0 &&
    (!value.endsWith("%") || Number.parseFloat(value) <= 100);
}
function applyImageWidth(value) {
  if (!editor.isActive("image")) return;
  const width = value.trim();
  if (!validImageWidth(width)) {
    imageWidth.setCustomValidity("0보다 큰 px 또는 100 이하의 %를 입력하세요 (예: 480px, 70%)");
    imageWidth.reportValidity();
    return;
  }
  imageWidth.setCustomValidity("");
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.chain().focus().updateAttributes("image", { width }).run();
}
imageWidth.addEventListener("input", () => imageWidth.setCustomValidity(""));
imageWidth.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applyImageWidth(imageWidth.value);
  }
});
for (const b of imageSize.querySelectorAll("button")) {
  b.onmousedown = (event) => event.preventDefault();
  b.onclick = () => applyImageWidth(b.dataset.width === "custom" ? imageWidth.value : b.dataset.width);
}
function syncImageSize() {
  const active = editor.isActive("image");
  imageSize.disabled = !active;
  imageSize.querySelector("span").hidden = active;
  imageWidth.value = active ? editor.getAttributes("image").width : "";
  imageWidth.setCustomValidity("");
}
editor.on("selectionUpdate", syncImageSize);
editor.on("update", syncImageSize);
syncImageSize();
button("이미지 설정", () => {
  if (!editor.isActive("image")) throw Error("이미지를 먼저 클릭하세요");
  const a = editor.getAttributes("image");
  const width = prompt("너비 (예: 70% 또는 480px)", a.width);
  if (width === null) return;
  if (!validImageWidth(width))
    throw Error("너비는 0보다 큰 px 또는 100 이하의 %로 입력하세요");
  const align = prompt("정렬: left / center / right", a.align);
  if (align === null) return;
  if (!["left", "center", "right"].includes(align))
    throw Error("정렬 값을 확인하세요");
  const alt = prompt("대체 텍스트", a.alt);
  if (alt === null) return;
  const caption = prompt("캡션", a.caption);
  if (caption === null) return;
  editor
    .chain()
    .focus()
    .updateAttributes("image", { width, align, alt, caption })
    .run();
});
function body() {
  return mode === "markdown"
    ? $("#markdown").value
    : portableImages(toMarkdown(editor.getHTML()), session?.config.baseurl);
}
function collect() {
  return {
    ...post,
    visibility: $("#visibility").value,
    meta: {
      ...post.meta,
      title: $("#title").value,
      date:
        $("#date").value.replace("T", " ") +
        ($("#date").value.length === 16 ? ":00" : "") +
        " +0900",
      categories: $("#categories")
        .value.split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      subcategory: $("#subcategory").value,
      tags: $("#tags")
        .value.split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    },
    body: body(),
  };
}
let scrollRatio = 0;
let previewLoading = false;
const syncedScroll = new WeakMap();
const writingScroller = () => mode === "markdown" ? $("#markdown") : $("#writing");
function applyScroll(element) {
  if (!element) return;
  const top = scrollRatio * Math.max(0, element.scrollHeight - element.clientHeight);
  syncedScroll.set(element, top);
  element.scrollTop = top;
}
function syncScroll(source, target) {
  if ($("#layout").value !== "split" || previewLoading) return;
  const expected = syncedScroll.get(source);
  syncedScroll.delete(source);
  if (expected !== undefined && Math.abs(source.scrollTop - expected) < 2) return;
  const range = source.scrollHeight - source.clientHeight;
  if (range <= 0) return;
  scrollRatio = source.scrollTop / range;
  applyScroll(target);
}
for (const scroller of [$("#writing"), $("#markdown")]) {
  scroller.addEventListener("scroll", () => {
    if (scroller === writingScroller()) syncScroll(scroller, $("#preview").contentDocument?.scrollingElement);
  });
}
$("#preview").addEventListener("load", () => {
  previewLoading = false;
  const doc = $("#preview").contentDocument;
  if (!doc) return;
  if ($("#layout").value === "split") applyScroll(doc.scrollingElement);
  doc.addEventListener("scroll", () => syncScroll(doc.scrollingElement, writingScroller()));
});
function preview() {
  previewLoading = true;
  const p = collect();
  const html = md.render(localImages(p.body, session?.config.baseurl));
  $("#preview").srcdoc =
    `<!doctype html><html lang="ko"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/css/butterfolder.css"></head><body class="article-view"><div class="layout"><article class="reading">${p.meta.categories.map((c) => `<span class="topic">${esc(c)}</span>`).join(" ")}<h1>${esc(p.meta.title)}</h1><time>${esc(p.meta.date.slice(0, 10))}</time><div class="prose entry-body">${html}</div><div class="post-tags">${p.meta.tags.map((t) => `<a># ${esc(t)}</a>`).join("")}</div></article></div></body></html>`;
}
function setMode(next) {
  mode = next;
  $("#visual").hidden = mode === "markdown";
  $("#markdown").hidden = mode !== "markdown";
  toolbar.hidden = mode === "markdown";
  $("#mode").textContent =
    mode === "markdown" ? "시각 편집 모드" : "Markdown 모드";
  if ($("#layout").value === "split") requestAnimationFrame(() => applyScroll(writingScroller()));
}
function open(p = {}) {
  if (
    dirty &&
    !confirm(
      "저장하지 않은 변경을 떠날까요? 자동 저장 원고는 목록에서 복구할 수 있습니다.",
    )
  )
    return;
  loading = true;
  documentId++;
  scrollRatio = 0;
  $("#writing").scrollTop = 0;
  $("#markdown").scrollTop = 0;
  post = { ...p, id: p.id || crypto.randomUUID() };
  const m = p.meta || {};
  $("#title").value = m.title || "";
  $("#date").value = (
    m.date || new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 19)
  )
    .slice(0, 19)
    .replace(" ", "T");
  for (const k of ["categories", "tags"])
    $("#" + k).value = Array.isArray(m[k]) ? m[k].join(", ") : m[k] || "";
  $("#subcategory").value = m.subcategory || "";
  $("#visibility").value = p.visibility || "public";
  $("#markdown").value = p.body || "";
  editor.commands.setContent("");
  setMode(p.body ? "markdown" : "visual");
  dirty = false;
  version++;
  loading = false;
  status(p.file || "새 글");
  preview();
}
async function refresh() {
  posts = await api("posts");
  renderList();
  for (const [id, key] of [
    ["category-options", "categories"],
    ["tag-options", "tags"],
    ["sub-options", "subcategory"],
  ])
    $("#" + id).innerHTML = [
      ...new Set(posts.flatMap((p) => p.meta?.[key] || [])),
    ]
      .map((x) => `<option value="${esc(x)}">`)
      .join("");
}
function renderList() {
  const q = $("#search").value.toLowerCase();
  $("#list").replaceChildren();
  posts
    .filter((p) =>
      JSON.stringify([p.meta?.title, p.meta?.categories, p.meta?.tags])
        .toLowerCase()
        .includes(q),
    )
    .forEach((p) => {
      const b = document.createElement("button");
      b.textContent =
        (p.draft ? "[임시/비공개] " : "") + (p.meta?.title || "제목 없음");
      b.onclick = () => open(p);
      $("#list").append(b);
    });
}
async function upload(files) {
  const initial = documentId;
  for (const f of files) {
    const result = await api("image", f, true);
    if (initial !== documentId)
      throw Error("편집 문서가 변경되었습니다. 이미지를 다시 선택하세요");
    if (mode === "visual")
      editor
        .chain()
        .focus()
        .insertContentAt(editor.state.selection.to, [
          {
            type: "image",
            attrs: { src: result.url, alt: f.name || "이미지" },
          },
          { type: "paragraph" },
        ])
        .run();
    else {
      const t = $("#markdown");
      t.setRangeText(
        portableImages(`\n![이미지](${result.url})\n`, session?.config.baseurl),
        t.selectionStart,
        t.selectionEnd,
        "end",
      );
      changed();
    }
  }
}
$("#file").onchange = run(async (e) => {
  await upload([...e.target.files]);
  e.target.value = "";
});
$("#markdown").addEventListener("paste", (e) => {
  if (e.clipboardData.files.length) {
    e.preventDefault();
    run(() => upload([...e.clipboardData.files]))();
  }
});
$("#markdown").addEventListener("dragover", (e) => e.preventDefault());
$("#markdown").addEventListener("drop", (e) => {
  if (e.dataTransfer.files.length) {
    e.preventDefault();
    run(() => upload([...e.dataTransfer.files]))();
  }
});
$("#mode").onclick = () => {
  if (mode === "visual") {
    $("#markdown").value = body();
    setMode("markdown");
  } else {
    if (
      !confirm(
        "시각 편집으로 변환하면 지원하지 않는 HTML/Liquid 문법이 바뀔 수 있습니다. 원문을 임시 저장한 후 변환합니다. 계속할까요?",
      )
    )
      return;
    run(async () => {
      await api("draft", collect());
      editor.commands.setContent(
        toEditorHTML(localImages($("#markdown").value, session.config.baseurl)),
      );
      setMode("visual");
      changed();
    })();
  }
};
$(".metadata").addEventListener("input", changed);
$("#markdown").oninput = changed;
$("#search").oninput = renderList;
$("#new").onclick = () => open();
$("#layout").onchange = (e) => {
  $("#workspace").dataset.layout = e.target.value;
  if (e.target.value === "split") applyScroll(writingScroller());
  preview();
};
$("#device").onchange = (e) => {
  $("#preview").style.width = e.target.value === "mobile" ? "390px" : "100%";
  if ($("#layout").value === "split") requestAnimationFrame(() => applyScroll($("#preview").contentDocument?.scrollingElement));
};
async function draft() {
  const v = version;
  const result = await api("draft", collect());
  if (version === v) {
    post.id = result.id;
    status("로컬 임시 저장 완료 · " + new Date().toLocaleTimeString());
  }
  await refresh();
}
async function save() {
  const v = version,
    doc = documentId;
  const result = await api("save", collect());
  if (doc !== documentId) {
    await refresh();
    throw Error(
      "저장 중 다른 글을 열었습니다. 저장 결과는 목록에서 확인하세요",
    );
  }
  if (v === version) {
    post = { ...result, id: post.id || result.id };
    dirty = false;
    status(result.file ? `Markdown 저장 완료 · ${result.file}` : "비공개 원고 저장 완료");
  } else {
    post.file = result.file;
    post.revision = result.revision;
  }
  await refresh();
}
$("#draft").onclick = run(draft);
$("#save").onclick = run(save);
$("#delete").onclick = run(async () => {
  if (!post.file && !post.id) return;
  if (
    !confirm("이 글의 로컬 파일을 삭제할까요?")
  )
    return;
  await api("delete", post);
  dirty = false;
  open();
  await refresh();

});
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
let autosaving = false;
setInterval(async () => {
  if (dirty && !autosaving) {
    autosaving = true;
    try {
      await draft();
    } catch (e) {
      status("자동 저장 실패: " + e.message);
    } finally {
      autosaving = false;
    }
  }
}, 15000);
run(async () => {
  session = await (await fetch("/api/session")).json();
  await refresh();
  open();
  status("준비 완료 · 자동 저장 15초");
})();
