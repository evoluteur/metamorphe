/*
  Evolutility-UI-React
  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import { useEffect } from "react";
import pkg from "../../../package.json";
import { i18n_home as i18n } from "i18n/i18n";

import "./Home.scss";

// - the 3 pillars (strings: {id}Title and {id})
const pillars = ["shape", "socialize", "explore"];

// - comparison w/ an app written from scratch: [row, w/ Metamorphe, w/o]
const rows: [string, string | null, string][] = [
  ["lessModels", "lessWithModels", "lessWithoutModels"],
  ["lessApi", null, "lessWithoutApi"],
  ["lessUi", null, "lessWithoutUi"],
  ["lessTests", null, "lessWithoutTests"],
];

const Home = () => {
  useEffect(() => {
    document.title = "Metamorphe";
    window.scrollTo(0, 0);
  });

  return (
    <div className="evo-home">
      <section className="co-splash">
        <h1 className="siteTitle text-center">
          <span>Metamorphe</span>
          <span className="ns">
            {" "}
            <span className="version">v.{pkg.version}</span>
          </span>
        </h1>
        <h2 className="tBlue text-center">{i18n.tagline}</h2>
        <p className="home-intro text-center">{i18n.intro}</p>
        <div className="home-pillars">
          {pillars.map((p) => (
            <div key={p}>
              <h3>{i18n[p + "Title"]}</h3>
              <p>{i18n[p]}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="home-less">
        <h3 className="text-center">{i18n.lessTitle}</h3>
        <p className="text-center">{i18n.lessIntro}</p>
        <table>
          <thead>
            <tr>
              <th />
              <th>{i18n.lessWith}</th>
              <th>{i18n.lessWithout}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, withM, without]) => (
              <tr key={label}>
                <th scope="row">{i18n[label]}</th>
                <td>{withM ? i18n[withM] : "0"}</td>
                <td>{i18n[without]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{i18n.lessTotal}</th>
              <td>{i18n.lessWithTotal}</td>
              <td>{i18n.lessWithoutTotal}</td>
            </tr>
          </tfoot>
        </table>
        <p className="home-less-note text-center">{i18n.lessNote}</p>
      </section>
    </div>
  );
};

export default Home;
