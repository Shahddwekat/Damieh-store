// Logo is a background with a stencil, and printers skip backgrounds.
// This one is a real picture, so it always comes out on paper.
export default function PrintLogo() {
  return (
    // An SVG has nothing to optimize
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/damieh-logo.svg"
      alt="ضَمّة"
      width={80}
      height={59}
      className="brightness-0"
    />
  );
}
