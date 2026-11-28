import { fireEvent, render, screen } from "@testing-library/react";
import FieldSlider from "./FieldSlider";
import FieldValue from "../browse/FieldValue";
import type { Field } from "types/model";

const f = {
  id: "fear_love_point",
  type: "integer",
  label: "Fear-Love Point",
  min: 0,
  max: 10,
  widget: "slider",
} as Field;

describe("FieldSlider", () => {
  it("is a slider between min and max w/ its value (0 too)", () => {
    const onChange = vi.fn();
    render(<FieldSlider fieldDef={f} value={0} onChange={onChange} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("min", "0");
    expect(slider).toHaveAttribute("max", "10");
    expect(slider).toHaveValue("0");
    expect(screen.getByRole("status")).toHaveTextContent("0");
    fireEvent.change(slider, { target: { value: "7" } });
    expect(onChange).toHaveBeenCalled();
  });

  it("shows an empty value as –", () => {
    render(<FieldSlider fieldDef={f} value={null} onChange={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("–");
  });

  it("shows the value w/ a bar in Browse, List and Cards", () => {
    const { container } = render(<FieldValue fieldDef={f} value={7} />);
    expect(container).toHaveTextContent("7");
    const bar = container.querySelector(".evo-slider-bar > span");
    expect((bar as HTMLElement).style.width).toBe("70%");
  });
});
