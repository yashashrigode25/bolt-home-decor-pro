import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getProducts } from "@/lib/api";
import { useCategories } from "@/lib/categories-cache";
import { ROOMS } from "@/lib/rooms";
import type { Product } from "@/lib/types";

export function Shop({ filters }: { filters: { category?: string; room?: string; badge?: string; q?: string } }) {
  const products = useProducts();
  const cats = useCategories();
  const [category, setCategory] = useState<string>(filters.category ?? "All");
  const [room, setRoom] = useState<string>(filters.room ?? "All");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    setCategory(filters.category ?? "All");
    setRoom(filters.room ?? "All");
  }, [filters.category, filters.room]);

  const filtered = useMemo(() => {
    let list = products ?? [];
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (room !== "All") list = list.filter((p) => p.room === room);
    if (filters.badge) list = list.filter((p) => p.badge === filters.badge);
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    if (sort === "low") list = [...list].sort((a, b) => a.price_inr - b.price_inr);
    if (sort === "high") list = [...list].sort((a, b) => b.price_inr - a.price_inr);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, room, sort, filters.badge, filters.q]);

  return (
    <div className="max-w-7xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "Shop" }]} />
      <h1 className="font-serif text-4xl text-[#4a3a2c] mt-4 mb-1">
        {filters.q ? `Results for “${filters.q}”` : filters.badge === "SALE" ? "Sale" : category !== "All" ? category : "Shop All"}
      </h1>
      <p className="text-sm text-[#9c8d79] mb-6">{products ? `${filtered.length} pieces` : "Loading…"}</p>

      <div className="flex flex-wrap gap-2 mb-3">
        {["All", ...cats.map((c) => c.name)].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`text-xs px-4 py-1.5 rounded-full border transition-colors ${category === c ? "bg-[#80634D] text-[#FAF7F2] border-[#80634D]" : "border-[#EDE3D6] text-[#4a3a2c] hover:border-[#C6A46A]"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <span className="text-xs text-[#9c8d79] flex items-center gap-1"><SlidersHorizontal className="w-3.5 h-3.5" /> Room:</span>
        {["All", ...ROOMS].map((r) => (
          <button
            key={r}
            onClick={() => setRoom(r)}
            className={`text-xs px-3 py-1 rounded-full transition-colors ${room === r ? "bg-[#C6A46A] text-white" : "bg-[#EDE3D6]/60 text-[#4a3a2c] hover:bg-[#EDE3D6]"}`}
          >
            {r}
          </button>
        ))}
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto text-xs border border-[#EDE3D6] rounded-full px-3 py-1.5 bg-white text-[#4a3a2c] outline-none">
          <option value="featured">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {filtered.length === 0 && products && (
        <div className="text-center py-20">
          <p className="font-serif text-2xl text-[#4a3a2c] mb-2">Nothing here yet</p>
          <p className="text-sm text-[#9c8d79]">Try a different category or room — beautiful things await.</p>
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {products
          ? filtered.map((p) => <ProductCard key={p.id} product={p} />)
          : Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}

export function useProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  useEffect(() => {
    getProducts().then(setProducts).catch(() => setProducts([]));
  }, []);
  return products;
}
