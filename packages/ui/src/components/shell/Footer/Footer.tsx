import { memo } from "react";
import packageInfo from "../../../../package.json";

import "./Footer.scss";

const { version } = packageInfo;
const currentYear = new Date().getFullYear();

const Footer = memo(() => {
  return (
    <div className="evo-footer" role="contentinfo" data-testid="footer">
      <div>
        <a
          className="copyright"
          target="ui"
          rel="noopener noreferrer"
          href="https://github.com/evoluteur/metamorphe"
        >
          Metamorphe
        </a>{" "}
        v{version}
      </div>
      <div>
        &copy; {currentYear}{" "}
        <a
          href="https://evoluteur.github.io/"
          target="og"
          rel="noopener noreferrer"
        >
          Olivier Giulieri
        </a>
      </div>
    </div>
  );
});

export default Footer;
