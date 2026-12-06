"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

type Props = {
  html: string;
  highlights: string[];
  onAddHighlight: (text: string) => void;
  onRemoveHighlight: (text: string) => void;
  onSelectionActiveChange?: (active: boolean) => void;
};

function cleanLessonHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, iframe, object, embed, form, input, button, style").forEach((node) => node.remove());
  doc.body.querySelectorAll("*").forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      if (attribute.name.toLowerCase().startsWith("on")) element.removeAttribute(attribute.name);
      if ((attribute.name === "href" || attribute.name === "src") && /^\s*javascript:/i.test(attribute.value)) element.removeAttribute(attribute.name);
    });
  });
  return doc.body.innerHTML;
}

function applyHighlights(root: HTMLElement, highlights: string[]) {
  for (const phrase of highlights) {
    if (!phrase.trim()) continue;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest("mark[data-saved-highlight]")) continue;
      const textNode = node as Text;
      const value = textNode.textContent ?? "";
      const at = value.indexOf(phrase);
      if (at < 0 || !node.parentNode) continue;
      const tail = textNode.splitText(at);
      tail.splitText(phrase.length);
      const mark = document.createElement("mark");
      mark.dataset.savedHighlight = "true";
      mark.textContent = phrase;
      tail.parentNode?.replaceChild(mark, tail);
      break;
    }
  }
}

export function LessonBody({ html, highlights, onAddHighlight, onRemoveHighlight, onSelectionActiveChange }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState("");

  /* Báo ra ngoài khi thanh Lưu highlight đang hiện, để nút nghe đọc
     bài tự ẩn đi — hai nút cùng neo góc phải dưới sẽ đè lên nhau. */
  useEffect(() => {
    onSelectionActiveChange?.(selection !== "");
  }, [selection, onSelectionActiveChange]);

  useEffect(() => {
    if (!contentRef.current) return;
    contentRef.current.innerHTML = cleanLessonHtml(html);
    contentRef.current.querySelectorAll("table").forEach((table) => {
      if (table.parentElement?.classList.contains("rich-table")) return;
      const wrap = document.createElement("div");
      wrap.className = "rich-table";
      table.parentNode?.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
    applyHighlights(contentRef.current, highlights);
  }, [html, highlights]);

  function captureSelection() {
    const selected = window.getSelection()?.toString().replace(/\s+/g, " ").trim() ?? "";
    if (selected.length > 2 && selected.length < 220) setSelection(selected);
  }

  return (
    <>
      <div
        ref={contentRef}
        className="rich"
        onMouseUp={captureSelection}
        onTouchEnd={captureSelection}
        onClick={(event) => {
          const mark = (event.target as HTMLElement).closest("mark[data-saved-highlight]");
          if (mark) onRemoveHighlight(mark.textContent ?? "");
        }}
      />
      {selection && (
        <div className="selection-bar" role="status" aria-live="polite">
          <span className="selection-bar__quote">“</span>
          <p>{selection.length > 60 ? `${selection.slice(0, 60)}…` : selection}</p>
          <button
            className="button button--lime button--small"
            type="button"
            onClick={() => {
              onAddHighlight(selection);
              setSelection("");
              window.getSelection()?.removeAllRanges();
            }}
          >
            <Icon name="highlighter" size={14} /> Lưu highlight
          </button>
          <button className="icon-button icon-button--ghost" aria-label="Bỏ chọn" type="button" onClick={() => setSelection("")}>
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </>
  );
}
