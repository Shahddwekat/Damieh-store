import Logo from "@/components/Logo";

type ProductCardProps = {
  name: string;
  price: number;
};

export default function ProductCard({ name, price }: ProductCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-ink/10 bg-surface">
      {/* Placeholder: the product photo will go here */}
      <div className="flex aspect-square items-center justify-center bg-ink/5">
        <Logo className="w-20 text-ink/20" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-medium">{name}</h3>
        <p className="mt-1 text-lg font-bold">{price} ₪</p>
        <button
          type="button"
          className="mt-4 rounded-md bg-action px-3 py-3 text-sm font-medium text-white transition-colors hover:bg-action-dark"
        >
          أضيفي للسلة
        </button>
      </div>
    </article>
  );
}