// Shown as ready buttons in the dashboard, and used to put the models in order
// on the product page. Any other model can be typed by hand.
export const phoneModels = [
  "iPhone X",
  "iPhone XS",
  "iPhone XS Max",
  "iPhone XR",
  "iPhone 11",
  "iPhone 11 Pro",
  "iPhone 11 Pro Max",
  "iPhone 12",
  "iPhone 12 Pro",
  "iPhone 12 Pro Max",
  "iPhone 13",
  "iPhone 13 Pro",
  "iPhone 13 Pro Max",
  "iPhone 14",
  "iPhone 14 Plus",
  "iPhone 14 Pro",
  "iPhone 14 Pro Max",
  "iPhone 15",
  "iPhone 15 Plus",
  "iPhone 15 Pro",
  "iPhone 15 Pro Max",
  "iPhone 16",
  "iPhone 16 Plus",
  "iPhone 16 Pro",
  "iPhone 16 Pro Max",
  "iPhone 17",
  "iPhone 17 Pro",
  "iPhone 17 Pro Max",
];

// Known models come first, from old to new. Typed ones stay after them.
export function sortModels(models: string[]) {
  const place = (model: string) => {
    const index = phoneModels.indexOf(model);
    return index === -1 ? phoneModels.length : index;
  };
  return [...models].sort((a, b) => place(a) - place(b));
}
