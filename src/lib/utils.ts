export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

export const discountPct = (price: number, mrp: number) =>
  mrp > price ? Math.round((1 - price / mrp) * 100) : 0;

export const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
