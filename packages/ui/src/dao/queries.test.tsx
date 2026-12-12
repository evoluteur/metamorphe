import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  chatWrites,
  useAddComment,
  useDeleteComment,
  useUpdateComment,
} from "./queries";

afterEach(() => vi.unstubAllGlobals());

const setup = () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "",
        json: () => Promise.resolve({ id: 1, body: "Hi" }),
      }),
    ),
  );
  const client = new QueryClient();
  const spy = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const keys = () => spy.mock.calls.map(([f]) => f?.queryKey);
  return { wrapper, keys };
};

describe("comments: the views that show them are refreshed", () => {
  it("adding a comment refreshes the lists of the object", async () => {
    const { wrapper, keys } = setup();
    const { result } = renderHook(() => useAddComment("todo", 3), { wrapper });
    await act(() => result.current.mutateAsync("Hi"));
    expect(keys()).toContainEqual(["evol", "todo", "comments", 3]);
    expect(keys()).toContainEqual(["evol", "todo", "many"]);
    expect(keys()).toContainEqual(["evol", "comment"]);
  });

  it("deleting a comment refreshes the lists of the object", async () => {
    const { wrapper, keys } = setup();
    const { result } = renderHook(() => useDeleteComment("todo", 3), {
      wrapper,
    });
    await act(() => result.current.mutateAsync(1));
    expect(keys()).toContainEqual(["evol", "todo", "many"]);
  });

  it("editing a comment doesn't change the counts of the lists", async () => {
    const { wrapper, keys } = setup();
    const { result } = renderHook(() => useUpdateComment("todo", 3), {
      wrapper,
    });
    await act(() => result.current.mutateAsync({ commentId: 1, body: "Hey" }));
    expect(keys()).toContainEqual(["evol", "todo", "comments", 3]);
    expect(keys()).not.toContainEqual(["evol", "todo", "many"]);
  });
});

describe("chat: writes confirmed in the new messages", () => {
  const use = (name: string, confirm?: boolean) => ({
    role: "assistant",
    content: [{ type: "tool_use", name, input: confirm ? { confirm } : {} }],
  });
  const old = [{ role: "user", content: "hi" }, use("model_save", true)];

  it("finds nothing w/o a confirmed write (or in the old messages)", () => {
    expect(chatWrites([...old, use("record_create")], old.length)).toEqual({
      data: false,
      models: false,
    });
  });

  it("knows data writes and model changes", () => {
    expect(chatWrites([...old, use("record_create", true)], 2)).toEqual({
      data: true,
      models: false,
    });
    expect(chatWrites([...old, use("model_save", true)], 2)).toEqual({
      data: true,
      models: true,
    });
  });
});
