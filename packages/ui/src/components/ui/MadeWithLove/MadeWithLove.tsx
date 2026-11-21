// "Made in California with ♥" line (not used yet)
import { memo } from "react";

import "./MadeWithLove.scss";

const MadeWithLove = memo(({ place = "California" }: { place?: string }) => (
  <span className="evo-made-with-love" data-testid="made-with-love">
    Made in {place} with <span className="heart">♥</span>
  </span>
));

export default MadeWithLove;
