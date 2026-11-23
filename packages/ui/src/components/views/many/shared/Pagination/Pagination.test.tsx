import { render, screen } from "@testing-library/react";
import Pagination from "./Pagination";
import config from "config";

const { pageSize = 50 } = config;
const noOp = () => {};

describe("Pagination tests", () => {
  it("Pagination shows if fullCount > pageSize", async () => {
    render(
      <Pagination count={pageSize} fullCount={pageSize + 1} onClick={noOp} />,
    );
    const pagination = screen.queryByTestId("pagination");
    expect(pagination).toBeInTheDocument();
  });
  it("Pagination doesn't shows if fullCount = pageSize", async () => {
    render(<Pagination count={pageSize} fullCount={pageSize} onClick={noOp} />);
    const pagination = screen.queryByTestId("pagination");
    expect(pagination).not.toBeInTheDocument();
  });
  it("Pagination doesn't shows if fullCount < pageSize", async () => {
    render(
      <Pagination count={pageSize} fullCount={pageSize - 1} onClick={noOp} />,
    );
    const pagination = screen.queryByTestId("pagination");
    expect(pagination).not.toBeInTheDocument();
  });
});

describe("Pagination range", () => {
  it("shows the range before the pages", () => {
    render(
      <Pagination
        count={pageSize}
        fullCount={pageSize * 3}
        pageIndex={1}
        onClick={() => {}}
        summary="51 to 100 of 150 contacts"
      />,
    );
    expect(screen.getByTestId("pagination")).toHaveTextContent(
      /^51 to 100 of 150 contacts/,
    );
  });
});
