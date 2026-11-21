// Evolutility-UI-React :: /views/analytics/Network/Network.tsx

// Network view: graph of all the objects of a world and their relations
// (lov fields and collections). Layout and interactions (drag, zoom) by d3.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { i18n_network } from "i18n/i18n";
import { evoPath, pixPath, capitalize } from "utils/format";
import { getModel, modelsArray, useModelsVersion } from "utils/moMa";
import {
  buildNetwork,
  worldModels,
  type NetworkLink,
  type NetworkNode,
} from "utils/network";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import Alert from "components/ui/Alert/Alert";

import "./Network.scss";

type GNode = NetworkNode & SimulationNodeDatum;
type GLink = SimulationLinkDatum<GNode> & NetworkLink;

const WIDTH = 900;
const HEIGHT = 560;
const radius = (n: NetworkNode) => 22 + Math.min(n.degree, 8) * 2;

const Network = () => {
  const { entity } = useParams<{ entity: string }>();
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement>(null);
  const version = useModelsVersion();
  const model = getModel(entity);
  const world = model?.world;

  const network = useMemo(
    () => buildNetwork(worldModels(modelsArray, world)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [world, version],
  );
  const title = i18n_network.title.replace("{0}", capitalize(world || ""));

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const root = select(svg);
    root.selectAll("*").remove();

    const nodes: GNode[] = network.nodes.map((n) => ({ ...n }));
    const links: GLink[] = network.links.map((l) => ({ ...l }));
    const g = root.append("g");

    const link = g
      .append("g")
      .selectAll<SVGLineElement, GLink>("line")
      .data(links)
      .join("line")
      .attr("class", (d) => "net-link " + d.kind);
    link.append("title").text((d) => `${d.source} → ${d.target} (${d.label})`);

    const node = g
      .append("g")
      .selectAll<SVGGElement, GNode>("g")
      .data(nodes)
      .join("g")
      .attr("class", (d) => "net-node" + (d.id === entity ? " current" : ""))
      .attr("tabindex", 0)
      .attr("role", "link")
      .attr("aria-label", (d) => d.label)
      .on("click", (_e, d) => navigate(`/${evoPath}/${d.id}/list`))
      .on("keydown", (e: KeyboardEvent, d) => {
        if (e.key === "Enter") navigate(`/${evoPath}/${d.id}/list`);
      });
    node.append("title").text((d) => d.label);
    node.append("circle").attr("r", radius);
    node
      .filter((d) => !!d.icon)
      .append("image")
      .attr("href", (d) => pixPath + d.icon)
      .attr("x", -12)
      .attr("y", -12)
      .attr("width", 24)
      .attr("height", 24);
    node
      .append("text")
      .attr("y", (d) => radius(d) + 14)
      .attr("text-anchor", "middle")
      .text((d) => d.label);

    const sim = forceSimulation<GNode>(nodes)
      .force(
        "link",
        forceLink<GNode, GLink>(links)
          .id((d) => d.id)
          .distance(120),
      )
      .force("charge", forceManyBody().strength(-380))
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force(
        "collide",
        forceCollide<GNode>().radius((d) => radius(d) + 22),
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
        .on("zoom", (e) => g.attr("transform", e.transform.toString())),
    );

    return () => {
      sim.stop();
    };
  }, [network, entity, navigate]);

  return (
    <div className="evo-network">
      <ViewHeader
        entity={entity as string}
        title={title}
        view="network"
        count={network.nodes.length}
      />
      {network.nodes.length === 0 ? (
        <Alert type="info" message={i18n_network.empty} />
      ) : (
        <>
          <div className="net-legend">
            <span className="lov">{i18n_network.lov}</span>
            <span className="collection">{i18n_network.collection}</span>
            <span>{i18n_network.help}</span>
          </div>
          <svg
            ref={svgRef}
            className="net-svg"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={title}
          />
        </>
      )}
    </div>
  );
};

export default Network;
