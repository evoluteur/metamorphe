// - the Metamorphe symbol: one model (top) becomes many forms (database, API, UI, chat)
// - drawn in currentColor, on the same grid as the wordmark (assets/logos)

export const logoMarkPath =
  "M34 10L46 10L46 22L34 22L34 10M40 22L40 36M16 36L64 36M16 36L16 64M32 36L32 64M48 36L48 64M64 36L64 64";

type Props = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

const LogoMark = ({ size = 24, strokeWidth = 6, className }: Props) => (
  <svg
    className={className}
    viewBox="8 8 64 64"
    width={size}
    height={size}
    aria-hidden="true"
    focusable="false"
  >
    <path
      d={logoMarkPath}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

export default LogoMark;
