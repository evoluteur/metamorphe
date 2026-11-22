import { useEffect } from "react";
import ModelLinks from "components/views/comfort/ModelLinks";

import "./Demos.scss";

const Demos = () => {
  useEffect(() => {
    document.title = "My Apps";
    window.scrollTo(0, 0);
  });

  return (
    <div className="evo-demos">
      <h1>My Apps</h1>

      <p>These are a few sample apps built with Evolutility.</p>

      <ModelLinks />
    </div>
  );
};

export default Demos;
