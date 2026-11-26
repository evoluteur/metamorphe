import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Specs from "./Specs";

afterEach(() => vi.unstubAllGlobals());

const models = [
  {
    id: "album",
    title: "Albums",
    name: "album",
    namePlural: "albums",
    table: "music_album",
    world: "music",
    titleField: "title",
    fields: [
      { id: "title", type: "text", label: "Title", required: true },
      {
        id: "genre",
        type: "lov",
        label: "Genre",
        column: "genre_id",
        list: [{ id: 1, text: "Jazz" }],
      },
    ],
  },
  {
    id: "track",
    title: "Tracks",
    name: "track",
    namePlural: "tracks",
    table: "music_track",
    world: "music",
    fields: [
      {
        id: "album",
        type: "lov",
        label: "Album",
        object: "album",
        column: "album_id",
      },
    ],
  },
  {
    id: "object",
    name: "object",
    namePlural: "objects",
    dataSource: "models",
    fields: [],
  },
];

describe("Specs page", () => {
  it("documents the objects, their tables, fields and links", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          status: 200,
          statusText: "",
          json: () => Promise.resolve(models),
        }),
      ),
    );
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <Specs />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(await screen.findByText("music_album")).toBeInTheDocument();
    expect(screen.getByText("genre_id")).toBeInTheDocument();
    expect(screen.getByText("Jazz")).toBeInTheDocument();
    // - links between objects, both ways
    expect(screen.getByText(/Linked from/)).toBeInTheDocument();
    expect(screen.getByText(/Links to/)).toBeInTheDocument();
    // - not the Designer models
    expect(screen.queryByText("objects")).toBeNull();
    expect(screen.getByRole("link", { name: "OpenAPI" })).toBeInTheDocument();
  });
});
