import { render, screen } from "@testing-library/react";
import MadeWithLove from "./MadeWithLove";

describe("MadeWithLove", () => {
  it("shows the place and a heart", () => {
    render(<MadeWithLove />);
    expect(screen.getByTestId("made-with-love")).toHaveTextContent(
      "Made in California with ♥",
    );
  });
});
