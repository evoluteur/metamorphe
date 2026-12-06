// Evolutility-UI-React :: /views/analytics/Network/Network.tsx

// Network page (Designer): graph of all the objects of a world and their
// relations (lov fields and collections), w/ their first records.
// The world is in the url ("/designer/network?world=organizer"), default:
// the first one. Layout and interactions (drag, zoom) by d3.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { isHiddenWorld } from "components/shell/SideBar/appMenus";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { select } from "d3-selection";
import { zoom } from "d3-zoom";
import { drag } from "d3-drag";
import config from "config";
import { i18n_actions, i18n_network } from "i18n/i18n";
import { evoPath, pixPath, capitalize } from "utils/format";
import { getModel, modelsArray, useModelsVersion } from "utils/moMa";
import { useWorldRecords } from "dao/queries";
import {
  buildNetwork,
  buildRecordsNetwork,
  buildTagsNetwork,
  worldModels,
} from "utils/network";
import Drawer from "components/ui/Drawer/Drawer";
import One from "components/views/one/One";
import Alert from "components/ui/Alert/Alert";
import Card from "components/views/one/Card";
import NetworkFilters from "./NetworkFilters";
import { hiddenObjects, objectQuery } from "utils/networkFilters";

// - styles of the card shown on hover (as in the Cards view)
import "components/ui/Panel/Panel.scss";
import "components/views/many/Cards/Cards.scss";
import "./Network.scss";

// - max number of records (dots) per object
const MAX_RECORDS = config.networkMaxRecords;

// - node: an object (big, w/ icon) or a record (dot)
interface GNode extends SimulationNodeDatum {
  id: string;
  label: string;
  kind: "world" | "object" | "record" | "tag";
  /** object (model id) the node is, or belongs to */
  entity: string;
  /** record id (records only) */
  recordId?: string | number;
  icon?: string;
  degree: number;
  /** color index of the object */
  color: number;
}
interface GLink extends SimulationLinkDatum<GNode> {
  kind: "lov" | "collection" | "member" | "relation" | "world" | "tag";
  label?: string;
}

const WIDTH = 900;
const HEIGHT = 760;
const WORLD_ID = "__world__";
// - url param: show the tags of the records ("tags=1")
const tagsParam = "tags";
// - card of a record on hover (debounced, in ms)
const HOVER_SHOW_DELAY = 250;
const HOVER_HIDE_DELAY = 100;
const radius = (n: GNode) =>
  n.kind === "record"
    ? 7
    : n.kind === "world"
      ? 16
      : n.kind === "tag"
        ? 9 + Math.min(n.degree, 10)
        : 22 + Math.min(n.degree, 8) * 2;

// - worlds (apps) of the models stored in tables, in the order of the menu
const allWorlds = (): string[] => [
  ...new Set(
    modelsArray
      .filter(
        (m) =>
          !m.dataSource &&
          m.active !== false &&
          !!m.world &&
          !isHiddenWorld(m.world),
      )
      .map((m) => m.world as string),
  ),
];

export interface NetworkProps {
  /** World shown, in another page (ex: page "Graph" of the Dashboards): no
   *  title nor world dropdown (default: the world of the url) */
  world?: string;
  /** In a card (dashboards): no filters, count, tags, legend nor border */
  compact?: boolean;
}

const Network = ({ world: worldProp, compact = false }: NetworkProps = {}) => {
  const embedded = worldProp !== undefined;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement>(null);
  // - record shown in the side panel (click on a dot)
  // - record under the mouse: shown as a card (position in the graph box)
  const [hovered, setHovered] = useState<{
    entity: string;
    id: string | number;
    x: number;
    y: number;
    /** On the left / above the dot (more room there) */
    left: boolean;
    up: boolean;
  } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  // - no card shown after the page is left
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  const [selected, setSelected] = useState<{
    entity: string;
    id: string;
    title: string;
  } | null>(null);
  const version = useModelsVersion();
  const worlds = useMemo(
    () => allWorlds(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version],
  );
  const world = embedded ? worldProp : searchParams.get("world") || worlds[0];
  const params = useMemo(
    () =>
      compact
        ? ({} as Record<string, string>)
        : Object.fromEntries(searchParams.entries()),
    [searchParams, compact],
  );
  const hidden = hiddenObjects(params);
  const hiddenKey = hidden.join(",");

  // - all the objects of the world (filter chips), and the ones shown
  const allModels = useMemo(
    () => worldModels(modelsArray, world),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [world, version],
  );
  const models = useMemo(
    () => allModels.filter((m) => !hiddenKey.split(",").includes(m.id)),
    [allModels, hiddenKey],
  );
  const network = useMemo(() => buildNetwork(models), [models]);
  // - search and filters of each object
  const queries = useMemo(
    () =>
      Object.fromEntries(models.map((m) => [m.id, objectQuery(params, m.id)])),
    [models, params],
  );
  const { records, totals } = useWorldRecords(
    useMemo(() => models.map((m) => m.id), [models]),
    MAX_RECORDS,
    queries,
  );
  const recordsNetwork = useMemo(
    () => buildRecordsNetwork(models, records),
    [models, records],
  );
  // - record under the mouse (its data from the lists)
  const hoveredModel = hovered ? getModel(hovered.entity) : undefined;
  const hoveredRecord = hovered
    ? records[hovered.entity]?.find((r) => String(r.id) === String(hovered.id))
    : undefined;
  // - tags of the records (checkbox "Tags"), linked to their records
  const showTags = !compact && searchParams.get(tagsParam) === "1";
  const tagsNetwork = useMemo(
    () => (showTags ? buildTagsNetwork(models, records) : null),
    [showTags, models, records],
  );
  const toggleTags = () =>
    setSearchParams(
      (sp) => {
        if (showTags) sp.delete(tagsParam);
        else sp.set(tagsParam, "1");
        return sp;
      },
      { replace: true },
    );

  // - some object has more records than shown
  const truncated = Object.values(records).some((r) => r.length >= MAX_RECORDS);
  const title = i18n_network.title.replace("{0}", capitalize(world || ""));

  useEffect(() => {
    if (!embedded) document.title = title;
  }, [title, embedded]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const root = select(svg);
    root.selectAll("*").remove();

    const colorOf = (id: string) =>
      Math.max(
        0,
        network.nodes.findIndex((n) => n.id === id),
      );
    // - central node for the world, linked to all its objects
    const worldNode: GNode = {
      id: WORLD_ID,
      label: capitalize(world || i18n_network.world),
      kind: "world",
      entity: WORLD_ID,
      degree: 0,
      color: 0,
      fx: WIDTH / 2,
      fy: HEIGHT / 2,
    };
    const nodes: GNode[] = [
      worldNode,
      ...network.nodes.map<GNode>((n) => ({
        ...n,
        kind: "object",
        entity: n.id,
        color: colorOf(n.id),
      })),
      ...recordsNetwork.nodes.map<GNode>((r) => ({
        id: r.id,
        label: r.label,
        kind: "record",
        entity: r.entity,
        recordId: r.recordId,
        degree: 0,
        color: colorOf(r.entity),
      })),
      ...(tagsNetwork?.nodes || []).map<GNode>((t) => ({
        id: t.id,
        label: "#" + t.label,
        kind: "tag",
        entity: t.id,
        degree: t.count,
        color: 0,
      })),
    ];
    const links: GLink[] = [
      ...network.nodes.map<GLink>((n) => ({
        source: WORLD_ID,
        target: n.id,
        kind: "world",
      })),
      ...network.links.map<GLink>((l) => ({ ...l })),
      ...recordsNetwork.links.map<GLink>((l) => ({ ...l })),
      ...(tagsNetwork?.links || []).map<GLink>((l) => ({ ...l, kind: "tag" })),
    ];
    const open = (d: GNode) =>
      d.kind === "world" || d.kind === "tag"
        ? undefined
        : d.kind === "record"
          ? setSelected({
              entity: d.entity,
              id: String(d.recordId),
              title: d.label,
            })
          : navigate(`/${evoPath}/${d.id}/list`);
    const g = root.append("g");

    const link = g
      .append("g")
      .selectAll<SVGLineElement, GLink>("line")
      .data(links)
      .join("line")
      .attr("class", (d) => "net-link " + d.kind);
    link.append("title").text((d) => d.label || "");

    const node = g
      .append("g")
      .selectAll<SVGGElement, GNode>("g")
      .data(nodes)
      .join("g")
      .attr("class", (d) => `net-node ${d.kind} c${d.color % 10}`)
      .attr("tabindex", 0)
      .attr("role", (d) =>
        d.kind === "world" || d.kind === "tag" ? "img" : "link",
      )
      .attr("aria-label", (d) => d.label)
      .on("click", (_e, d) => {
        window.clearTimeout(hoverTimer.current);
        setHovered(null);
        open(d);
      })
      .on("keydown", (e: KeyboardEvent, d) => {
        if (e.key === "Enter") open(d);
      })
      // - records: a card on hover (the others: their name in a tooltip)
      // - debounced: shown after a short stay on the dot, hidden a bit after
      //   leaving it (no flashing when the mouse crosses the graph)
      .on("mouseenter", (e: MouseEvent, d) => {
        if (d.kind !== "record" || d.recordId == null) return;
        const box = boxRef.current?.getBoundingClientRect();
        if (!box) return;
        const card = {
          entity: d.entity,
          id: d.recordId,
          x: e.clientX - box.left,
          y: e.clientY - box.top,
          left: e.clientX - box.left > box.width / 2,
          up: e.clientY - box.top > box.height / 2,
        };
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(
          () => setHovered(card),
          HOVER_SHOW_DELAY,
        );
      })
      .on("mouseleave", () => {
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(
          () => setHovered(null),
          HOVER_HIDE_DELAY,
        );
      });
    node
      .filter((d) => d.kind !== "record")
      .append("title")
      .text((d) => d.label);
    node.append("circle").attr("r", radius);
    node
      .filter((d) => d.kind === "object" && !!d.icon)
      .append("image")
      .attr("href", (d) => pixPath + d.icon)
      .attr("x", -12)
      .attr("y", -12)
      .attr("width", 24)
      .attr("height", 24);
    node
      .filter((d) => d.kind !== "record")
      .append("text")
      .attr("y", (d) => radius(d) + 14)
      .attr("text-anchor", "middle")
      .text((d) => d.label);

    const sim = forceSimulation<GNode>(nodes)
      .force(
        "link",
        forceLink<GNode, GLink>(links)
          .id((d) => d.id)
          .distance((d) =>
            d.kind === "member"
              ? 45
              : d.kind === "tag"
                ? 60
                : d.kind === "relation"
                  ? 70
                  : d.kind === "world"
                    ? 75
                    : 130,
          )
          .strength((d) =>
            d.kind === "member" ? 0.9 : d.kind === "world" ? 0.9 : 0.3,
          ),
      )
      .force(
        "charge",
        forceManyBody<GNode>().strength((d) =>
          d.kind === "record" ? -25 : -250,
        ),
      )
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force(
        "collide",
        forceCollide<GNode>().radius(
          (d) => radius(d) + (d.kind === "record" ? 2 : 10),
        ),
      )
      .on("tick", () => {
        link
          .attr("x1", (d) => (d.source as GNode).x ?? 0)
          .attr("y1", (d) => (d.source as GNode).y ?? 0)
          .attr("x2", (d) => (d.target as GNode).x ?? 0)
          .attr("y2", (d) => (d.target as GNode).y ?? 0);
        node.attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
      });

    node.call(
      drag<SVGGElement, GNode>()
        .on("start", (e, d) => {
          if (!e.active) sim.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (e, d) => {
          d.fx = e.x;
          d.fy = e.y;
        })
        .on("end", (e, d) => {
          if (!e.active) sim.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }),
    );
    root.call(
      zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.3, 3])
        // - in a card (dashboards): the wheel scrolls the page (no zoom),
        // - dragging the background still moves the graph
        .filter(
          (e: Event) =>
            !(compact && e.type === "wheel") &&
            // - d3's default: ctrl + wheel (pinch) zooms, ctrl + click not
            (!(e as MouseEvent).ctrlKey || e.type === "wheel") &&
            !(e as MouseEvent).button,
        )
        .on("zoom", (e) => g.attr("transform", e.transform.toString())),
    );

    return () => {
      sim.stop();
    };
  }, [network, recordsNetwork, tagsNetwork, navigate, world, compact]);

  return (
    <div className={compact ? "evo-network net-compact" : "evo-network"}>
      {!compact && (
        <div className="evo-page-header net-header">
          {!embedded && <h1 className="page-title">{i18n_network.page}</h1>}
          {!embedded && (
            <label>
              {i18n_network.world}{" "}
              <select
                className="form-control"
                value={world || ""}
                onChange={(e) =>
                  // - another world: its filters are cleared (not the options)
                  setSearchParams(
                    {
                      world: e.target.value,
                      ...(showTags ? { [tagsParam]: "1" } : {}),
                    },
                    { replace: true },
                  )
                }
              >
                {worlds.map((w) => (
                  <option key={w} value={w}>
                    {capitalize(w)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="net-count">
            {(() => {
              const shown = recordsNetwork.nodes.length;
              const total = Object.values(totals).reduce((a, n) => a + n, 0);
              // - "114 records" when all are shown, "50 / 114 records" if not
              const count =
                shown === total ? String(shown) : `${shown} / ${total}`;
              return (
                truncated ? i18n_network.recordsMax : i18n_network.records
              )
                .replace("{0}", count)
                .replace("{1}", String(MAX_RECORDS));
            })()}
          </span>
        </div>
      )}
      {!compact && allModels.length > 0 && (
        <NetworkFilters
          models={allModels}
          params={params}
          onChange={(p) => setSearchParams(p, { replace: true })}
        />
      )}
      {network.nodes.length === 0 ? (
        <Alert type="info" message={i18n_network.empty} />
      ) : (
        <>
          <div className="net-box" ref={boxRef}>
            <svg
              ref={svgRef}
              className="net-svg"
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              aria-label={title}
            />
            {hoveredRecord && hoveredModel && (
              <div
                className="net-hover-card evol-many-cards"
                style={{
                  // - beside the dot, on the side w/ more room
                  left: hovered!.x + 16,
                  top: hovered!.y + 16,
                  transform: `translate(${hovered!.left ? "calc(-100% - 32px)" : "0"}, ${hovered!.up ? "calc(-100% - 32px)" : "0"})`,
                }}
                role="tooltip"
              >
                <div className="evol-cards">
                  <Card
                    entity={hovered!.entity}
                    fields={hoveredModel.fields.filter((f) => f.inMany)}
                    data={hoveredRecord}
                  />
                </div>
              </div>
            )}
          </div>
          {!compact && (
            <div className="net-legend">
              <span className="lov">{i18n_network.lov}</span>
              <span className="collection">{i18n_network.collection}</span>
              <label className="net-tags-check">
                <input
                  type="checkbox"
                  checked={showTags}
                  onChange={toggleTags}
                />
                {i18n_network.tags}
              </label>
              <span>{i18n_network.help}</span>
            </div>
          )}
        </>
      )}
      <Drawer
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={capitalize(getModel(selected?.entity)?.name || "")}
        link={
          selected
            ? {
                to: `/${evoPath}/${selected.entity}/browse/${selected.id}`,
                label: i18n_actions.openPage.replace(
                  "{0}",
                  getModel(selected.entity)?.name || "",
                ),
              }
            : null
        }
      >
        {selected && (
          <One
            key={selected.entity + selected.id}
            entity={selected.entity}
            id={selected.id}
            view="browse"
            onCancel={() => setSelected(null)}
          />
        )}
      </Drawer>
    </div>
  );
};

export default Network;
