/*
  Evolutility-UI-React
  https://github.com/evoluteur/evolutility-ui-react
  (c) 2026 Olivier Giulieri
*/

import { useEffect } from "react";
import pkg from "../../../package.json";

import "./Home.scss";

const Home = () => {
  useEffect(() => {
    document.title = "Evolutility";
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
        <h2 className="tBlue text-center">The database your AI can reshape</h2>
      </section>
    </div>
  );
};

export default Home;
