/* Làm sạch HTML bài học trước khi đưa vào trang.
   Nội dung hiện do nhóm tự biên soạn, nhưng bộ lọc viết theo danh sách
   CHO PHÉP (allowlist) để nếu sau này có thêm người nhập liệu thì mã độc
   cũng không lọt: thẻ lạ bị gỡ (giữ lại chữ bên trong), thẻ nguy hiểm bị
   xóa cả nội dung, thuộc tính chỉ còn class và vài thuộc tính an toàn,
   liên kết/ảnh chỉ nhận giao thức an toàn. */

const HTML_NS = "http://www.w3.org/1999/xhtml";

/* Xóa kèm toàn bộ nội dung bên trong. */
const DROP_WITH_CONTENTS = new Set([
  "script", "style", "iframe", "object", "embed", "svg", "math", "form",
  "button", "input", "select", "textarea", "link", "meta", "base", "title",
  "noscript", "template", "video", "audio", "source", "track", "canvas",
  "frame", "frameset", "applet",
]);

const ALLOWED_TAGS = new Set([
  "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "li", "div", "span",
  "strong", "em", "b", "i", "u", "s", "small", "sub", "sup", "blockquote",
  "br", "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "caption", "a", "img", "figure", "figcaption", "mark", "code", "pre",
]);

const TAG_ATTRS: Record<string, ReadonlySet<string>> = {
  a: new Set(["href", "title"]),
  img: new Set(["src", "alt", "title", "width", "height"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan", "scope"]),
};

/* Kiểm tra URL: bóc mọi ký tự điều khiển/khoảng trắng (tránh lách kiểu
   "java\tscript:"), rồi chỉ cho phép giao thức trong danh sách. URL tương
   đối và neo trong trang luôn an toàn. Ảnh raster dạng data: được phép,
   riêng svg dạng data: thì không (có thể chứa mã). */
function isSafeUrl(raw: string, kind: "href" | "src"): boolean {
  const compact = raw.replace(/[\u0000-\u0020]+/g, "");
  if (!compact) return false;
  if (compact.startsWith("#")) return kind === "href";
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(compact);
  if (!schemeMatch) return true; // đường dẫn tương đối
  const scheme = schemeMatch[1].toLowerCase();
  if (kind === "href") return scheme === "http" || scheme === "https" || scheme === "mailto" || scheme === "tel";
  if (scheme === "http" || scheme === "https") return true;
  return /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(compact);
}

export function cleanLessonHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const elements = [...doc.body.querySelectorAll("*")];
  for (const element of elements) {
    if (!element.isConnected) continue;
    const tag = element.tagName.toLowerCase();
    if (element.namespaceURI !== HTML_NS || DROP_WITH_CONTENTS.has(tag)) {
      element.remove();
      continue;
    }
    if (!ALLOWED_TAGS.has(tag)) {
      /* Thẻ lạ nhưng vô hại: gỡ thẻ, giữ lại nội dung bên trong. */
      const parent = element.parentNode;
      if (!parent) continue;
      while (element.firstChild) parent.insertBefore(element.firstChild, element);
      element.remove();
      continue;
    }
    const allowedAttrs = TAG_ATTRS[tag];
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      const keep = name === "class" || (allowedAttrs?.has(name) ?? false);
      if (!keep) {
        element.removeAttribute(attribute.name);
        continue;
      }
      if (name === "href" && !isSafeUrl(attribute.value, "href")) element.removeAttribute(attribute.name);
      if (name === "src" && !isSafeUrl(attribute.value, "src")) element.removeAttribute(attribute.name);
    }
  }
  return doc.body.innerHTML;
}
