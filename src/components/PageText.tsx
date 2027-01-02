type PageTextProps = {
  text: string;
};

type Block =
  | { kind: "title" | "text"; text: string }
  | { kind: "list"; items: string[] };

// "# " starts a title, "- " starts a point, and anything else is a paragraph
function readBlocks(text: string) {
  const blocks: Block[] = [];

  for (const line of text.split("\n").map((item) => item.trim())) {
    const last = blocks.at(-1);
    if (!line) continue;

    if (line.startsWith("#")) {
      blocks.push({ kind: "title", text: line.replace(/^#+\s*/, "") });
    } else if (/^[-•]\s*/.test(line)) {
      const item = line.replace(/^[-•]\s*/, "");
      if (last?.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else {
      blocks.push({ kind: "text", text: line });
    }
  }
  return blocks;
}

// Shows the simple text that is written in the dashboard
export default function PageText({ text }: PageTextProps) {
  return readBlocks(text).map((block, index) => {
    if (block.kind === "title") {
      return (
        <h2 key={index} className="mt-9 text-xl font-bold">
          {block.text}
        </h2>
      );
    }
    if (block.kind === "list") {
      return (
        <ul
          key={index}
          className="mt-3 list-disc space-y-2 ps-5 leading-8 marker:text-brand"
        >
          {block.items.map((item, position) => (
            <li key={position} className="break-words">
              {item}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={index} className="mt-3 break-words leading-8">
        {block.text}
      </p>
    );
  });
}
