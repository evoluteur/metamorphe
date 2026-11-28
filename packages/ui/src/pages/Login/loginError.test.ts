import { describe, expect, it } from "vitest";
import { ApiError } from "dao/api";
import { loginError } from "./Login";

describe("loginError", () => {
  it("wrong login or password", () => {
    expect(loginError(new ApiError("Invalid login or password.", 401))).toEqual(
      { message: "Invalid login or password." },
    );
  });

  it("too many tries: the message of the server", () => {
    expect(loginError(new ApiError("Too many failed logins.", 429))).toEqual({
      message: "Too many failed logins.",
    });
  });

  it("error of the server", () => {
    expect(loginError(new ApiError("Table missing.", 500))).toEqual({
      title: "Server error (500)",
      message: "Table missing.",
    });
  });

  it("server not reachable", () => {
    expect(loginError(new ApiError("Failed to fetch."))).toEqual({
      title: "Can't reach the server",
      message: "Failed to fetch.",
    });
  });
});
