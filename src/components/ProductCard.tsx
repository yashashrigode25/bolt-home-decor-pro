import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, discountPct } from "@/lib/utils";
import { useShop } from "@/lib/shop-context";

export function BadgeChip({ badge }: { badge: string }) {
  const styles: Record<string, string> = {
    NEW: "bg-[#A8AD91] text-white",
    BESTSELLER: "bg-[#80634D] text-white",
    SALE: "bg-[#b3543f] text-white",
  };
  return (
    <span className={`absolute top-3 left-3 z-10 text-[10px] font-semibold tracking-widest px-3 py-1 rounded-full ${styles[badge] ?? "bg-[#C6A46A] text-white"}`}>
      {badge}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, inWishlist } = useShop();
  const wished = inWishlist(product.id);
  const pct = discountPct(product.price_inr, product.mrp_inr);

  return (
    <div className="group bg-[#FFFDF9] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 border border-[#EDE3D6]/60">
      <div className="relative aspect-[4/5] overflow-hidden cursor-pointer" onClick={() => (window.location.hash = `#/product/${product.slug}`)}>
        {product.badge && <BadgeChip badge={product.badge} />}
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          onError={(e) => (e.currentTarget.src = "https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800")}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt=""
            loading="lazy"
            onError={(e) => (e.currentTarget.style.display = "none")}
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}
        <button
          aria-label="Toggle wishlist"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow hover:scale-110 transition-transform"
        >
          <Heart className={`w-4 h-4 transition-all ${wished ? "fill-[#b3543f] text-[#b3543f] scale-110" : "text-[#80634D]"}`} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-[11px] tracking-widest uppercase text-[#C6A46A] mb-1">{product.category}</p>
        <h3
          className="font-serif text-lg leading-snug mb-1.5 cursor-pointer hover:text-[#80634D] transition-colors line-clamp-1"
          onClick={() => (window.location.hash = `#/product/${product.slug}`)}
        >
          {product.name}
        </h3>
        <div className="flex items-center gap-1 text-xs text-[#80634D] mb-2">
          <Star className="w-3.5 h-3.5 fill-[#C6A46A] text-[#C6A46A]" />
          {product.rating} <span className="text-[#b8ab98]">({product.reviews})</span>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold">{formatINR(product.price_inr)}</span>
            {pct > 0 && (
              <>
                <span className="text-xs text-[#b8ab98] line-through">{formatINR(product.mrp_inr)}</span>
                <span className="text-xs font-medium text-[#4a7c59]">{pct}% off</span>
              </>
            )}
          </div>
          <button
            aria-label="Add to cart"
            onClick={() => addToCart(product)}
            className="w-9 h-9 rounded-full bg-[#80634D] text-[#FFFDF9] flex items-center justify-center hover:bg-[#C6A46A] active:scale-90 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-[#FFFDF9] rounded-2xl overflow-hidden border border-[#EDE3D6]/60 animate-pulse">
      <div className="aspect-[4/5] bg-[#EDE3D6]" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-1/3 bg-[#EDE3D6] rounded" />
        <div className="h-4 w-3/4 bg-[#EDE3D6] rounded" />
        <div className="h-4 w-1/4 bg-[#EDE3D6] rounded" />
      </div>
    </div>
  );
}
