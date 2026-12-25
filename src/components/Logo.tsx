type LogoProps = {
  className?: string;
};

// Uses the SVG as a stencil, so the logo takes the current text color
export default function Logo({ className = "" }: LogoProps) {
  return (
    <span
      role="img"
      aria-label="ضَمّة"
      className={`block aspect-[60.6/44.4] bg-current ${className}`}
      style={{
        mask: "url(/damieh-logo.svg) center / contain no-repeat",
        WebkitMask: "url(/damieh-logo.svg) center / contain no-repeat",
      }}
    />
  );
}