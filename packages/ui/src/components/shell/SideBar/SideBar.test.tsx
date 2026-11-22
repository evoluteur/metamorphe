import { render, screen } from "@testing-library/react";
import { MemoryRouter as Router } from "react-router-dom";
import SideBar from "./SideBar";

describe("SideBar widget tests", () => {
  it("SideBar shows My Apps", async () => {
    render(
      <Router>
        <SideBar />
      </Router>,
    );
    const sidebar = screen.getByTestId("sidebar");
    // - documentation is hidden for now
    expect(sidebar).not.toHaveTextContent("Documentation");
    expect(sidebar).toHaveTextContent("My Apps");
  });
});
