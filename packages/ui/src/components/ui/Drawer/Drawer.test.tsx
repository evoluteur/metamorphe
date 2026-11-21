import { fireEvent, render, screen } from "@testing-library/react";
import Drawer from "./Drawer";

describe("Drawer", () => {
  it("shows its content when open, and closes", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Drawer isOpen={false} onClose={onClose} title="Panel">
        Content
      </Drawer>,
    );
    expect(screen.queryByText("Content")).toBeNull();
    rerender(
      <Drawer isOpen onClose={onClose} title="Panel">
        Content
      </Drawer>,
    );
    expect(screen.getByText("Content")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onClose).toHaveBeenCalled();
  });
});
