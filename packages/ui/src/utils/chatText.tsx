// Text of the answers of Claude in the chat: a small part of Markdown
// (paragraphs, lists, tables, **bold**, *italic*, `code`, links), as React
// elements: no HTML from the text is ever rendered.
// Links to the app ("/demos/todo/browse/3") open in the app, others in a tab.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

// - inline marks: links, bold, italic, code
const inlineRe =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\s][^*]*)\*/g;

const safeUrl = (url: string) =>
  url.startsWith("/") || /^https?:\/\//i.test(url) || /^mailto:/i.test(url);

export function chatInline(text: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(inlineRe)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) {
      const url = m[2];
      if (!safeUrl(url)) {
        out.push(m[1]);
      } else if (url.startsWith("/")) {
        out.push(
          <Link key={k} to={url}>
            {m[1]}
          </Link>,
        );
      } else {
        out.push(
          <a key={k} href={url} target="_blank" rel="noopener noreferrer">
            {m[1]}
          </a>,
        );
      }
    } else if (m[3] !== undefined) {
      out.push(<strong key={k}>{chatInline(m[3], k)}</strong>);
    } else if (m[4] !== undefined) {
      out.push(<code key={k}>{m[4]}</code>);
    } else {
      out.push(<em key={k}>{m[5]}</em>);
    }
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const tableCells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

// - blocks: paragraphs, lists (- or 1.), tables, headings (as bold lines)
export function chatText(text: string): ReactNode[] {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let b = 0;
  while (i < lines.length) {
    const line = lines[i];
    const k = "b" + b++;
    if (!line.trim()) {
      i++;
      continue;
    }
    // - list
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      const lis = items.map((it, j) => (
        <li key={j}>{chatInline(it, `${k}-${j}`)}</li>
      ));
      out.push(ordered ? <ol key={k}>{lis}</ol> : <ul key={k}>{lis}</ul>);
      continue;
    }
    // - table (header, separator, rows)
    if (
      line.trim().startsWith("|") &&
      /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] || "")
    ) {
      const head = tableCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(tableCells(lines[i]));
        i++;
      }
      out.push(
        <table key={k} className="evo-chat-table">
          <thead>
            <tr>
              {head.map((h, j) => (
                <th key={j}>{chatInline(h, `${k}-h${j}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>
                {r.map((c, j) => (
                  <td key={j}>{chatInline(c, `${k}-${ri}-${j}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      );
      continue;
    }
    // - heading: a bold line
    if (/^#{1,6}\s+/.test(line)) {
      out.push(
        <p key={k}>
          <strong>{chatInline(line.replace(/^#{1,6}\s+/, ""), k)}</strong>
        </p>,
      );
      i++;
      continue;
    }
    // - paragraph: the lines up to an empty line or another block
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) &&
      !/^#{1,6}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith("|")
    ) {
      para.push(lines[i]);
      i++;
    }
    if (!para.length) {
      para.push(lines[i]);
      i++;
    }
    out.push(
      <p key={k}>
        {para.map((l, j) => (
          <span key={j}>
            {j > 0 && <br />}
            {chatInline(l, `${k}-${j}`)}
          </span>
        ))}
      </p>,
    );
  }
  return out;
}

export default chatText;
