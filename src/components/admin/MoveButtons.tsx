import { ChevronDown, ChevronUp } from "lucide-react";

type MoveButtonsProps = {
  name: string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
};

const button =
  "flex size-11 items-center justify-center text-muted hover:text-action disabled:opacity-30";

// Moves a row up or down in a list
export default function MoveButtons({
  name,
  index,
  count,
  onMove,
}: MoveButtonsProps) {
  return (
    <div className="flex">
      <button
        type="button"
        aria-label={`طلّعي ${name} لفوق`}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        className={button}
      >
        <ChevronUp size={20} />
      </button>
      <button
        type="button"
        aria-label={`نزّلي ${name} لتحت`}
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
        className={button}
      >
        <ChevronDown size={20} />
      </button>
    </div>
  );
}

export function moveItem<Item>(items: Item[], from: number, to: number) {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
