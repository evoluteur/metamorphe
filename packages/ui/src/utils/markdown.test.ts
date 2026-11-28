import { markdownToText } from "./markdown";

describe("markdownToText", () => {
  it("removes the Markdown syntax", () => {
    expect(
      markdownToText(
        "# Title\n\nSome **bold** and _italic_ text, `code` and a [link](https://x.com).\n\n- one\n- two\n\n1. first\n> quote",
      ),
    ).toBe(
      "Title Some bold and italic text, code and a link. one two first quote",
    );
  });

  it("keeps the text of tables and code blocks", () => {
    expect(markdownToText("| a | b |\n|---|---|\n| 1 | 2 |")).toBe("a b 1 2");
    expect(markdownToText("```js\nconst x = 1;\n```")).toBe("const x = 1;");
  });

  it("is empty w/o text", () => {
    expect(markdownToText(null)).toBe("");
    expect(markdownToText("")).toBe("");
  });
});
