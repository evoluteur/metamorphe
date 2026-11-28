// Markdown → plain text (values of fields of type "markdown" in lists and
// cards: one line, w/o the Markdown syntax)

export const markdownToText = (md: unknown): string => {
  if (typeof md !== "string" || !md) return "";
  return (
    md
      // - code blocks: their content
      .replace(/```[^\n]*\n([\s\S]*?)```/g, "$1")
      // - images: their text; links: their text
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      // - headings, quotes, list bullets and numbers, rules, table lines
      .replace(/^\s{0,3}(#{1,6}|>+|[-*+]|\d+[.)])\s+/gm, "")
      .replace(/^\s*([-*_]\s*){3,}$/gm, "")
      .replace(/^\s*\|?(\s*:?-+:?\s*\|)+\s*:?-*:?\s*$/gm, "")
      .replace(/\|/g, " ")
      // - bold, italic, strike, inline code
      .replace(/(\*\*|__|~~|\*|_|`)(.+?)\1/g, "$2")
      .replace(/\s+/g, " ")
      .trim()
  );
};
