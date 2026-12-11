import { getCollecOpen, setCollecOpen, type CollecOpen } from "./collecOpen";

describe("collecOpen", () => {
  beforeEach(() => localStorage.clear());
  it("opens in a side panel by default", () => {
    expect(getCollecOpen()).toBe("panel");
  });
  it("keeps the choice of the user", () => {
    setCollecOpen("page");
    expect(getCollecOpen()).toBe("page");
    setCollecOpen("panel");
    expect(getCollecOpen()).toBe("panel");
  });
  it("ignores unknown values", () => {
    setCollecOpen("page");
    setCollecOpen("tab" as CollecOpen);
    expect(getCollecOpen()).toBe("page");
  });
});
