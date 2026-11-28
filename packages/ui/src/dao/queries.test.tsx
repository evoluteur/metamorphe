import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAddComment, useDeleteComment, useUpdateComment } from "./queries";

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
