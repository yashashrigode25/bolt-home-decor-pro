import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Star, Truck, RotateCcw, ShieldCheck, Minus, Plus } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { getProductBySlug, getReviews, addReview } from "@/lib/api";
import { useShop } from "@/lib/shop-context";
import { formatINR, discountPct } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";
import { useProducts } from "./Shop";

export function ProductDetail({ slug }: { slug: string }) {
  const { addToCart, toggleWishlist, inWishlist, toast } = useShop();
  const all = useProducts();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [form, setForm] = useState({ author: "", rating: 5, comment: "" });

  useEffect(() => {
    setProduct(null);
    setImg(0);
    setQty(1);
    getProductBySlug(slug).then((p) => {
      setProduct(p);
      if (p) getReviews(p.id).then(setReviews);
    });
    window.scrollTo(0, 0);
  }, [slug]);

  if (!product)
    return (
      <div className="max-w-7xl mx-auto px-5 py-10 grid md:grid-cols-2 gap-8">
        <div className="aspect-[4/5] rounded-2xl bg-[#EDE3D6] animate-pulse" />
        <div className="space-y-4 py-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-5 bg-[#EDE3D6] rounded animate-pulse" style={{ width: `${80 - i * 12}%` }} />)}
        </div>
      </div>
    );

  const pct = discountPct(product.price_inr, product.mrp_inr);
  const wished = inWishlist(product.id);
  const related = (all ?? []).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.comment.trim()) return;
    const err = await addReview(product.id, form.author.trim(), form.rating, form.comment.trim());
    if (!err) {
      toast("Thank you for your review!");
      setForm({ author: "", rating: 5, comment: "" });
      getReviews(product.id).then(setReviews);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "Shop", href: "#/shop" }, { label: product.category, href: `#/shop?category=${encodeURIComponent(product.category)}` }, { label: product.name }]} />
      <div className="grid md:grid-cols-2 gap-10 mt-6">
        {/* Gallery */}
        <div>
          <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-[#EDE3D6] relative">
            <img
              src={product.images[img]}
              alt={product.name}
              onError={(e) => (e.currentTarget.src = "https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800")}
              className="w-full h-full object-cover animate-fade"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 text-[10px] font-semibold tracking-widest px-3 py-1 rounded-full bg-[#C6A46A] text-white">{product.badge}</span>
            )}
          </div>
          <div className="flex gap-3 mt-3">
            {product.images.map((src, i) => (
              <button key={i} onClick={() => setImg(i)} className={`rounded-xl overflow-hidden w-20 aspect-square border-2 transition-colors ${i === img ? "border-[#C6A46A]" : "border-transparent"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#C6A46A] mb-2">{product.category} • {product.room}</p>
          <h1 className="font-serif text-4xl text-[#4a3a2c] leading-tight mb-3">{product.name}</h1>
          <div className="flex items-center gap-2 text-sm mb-5">
            <div className="flex text-[#C6A46A]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? "fill-current" : ""}`} />
              ))}
            </div>
            <span className="text-[#4a3a2c] font-medium">{product.rating}</span>
            <span className="text-[#9c8d79]">· {product.reviews} reviews</span>
          </div>
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-3xl font-semibold text-[#4a3a2c]">{formatINR(product.price_inr)}</span>
            {pct > 0 && (
              <>
                <span className="text-lg text-[#9c8d79] line-through">{formatINR(product.mrp_inr)}</span>
                <span className="text-sm font-medium text-[#4a7c59] bg-[#A8AD91]/15 px-2 py-0.5 rounded">{pct}% off</span>
              </>
            )}
          </div>
          <p className="text-xs text-[#9c8d79] mb-6">Inclusive of all taxes</p>
          <p className="text-[15px] leading-relaxed text-[#6b5d4d] mb-7">{product.description}</p>

          <div className="flex items-center gap-4 mb-7">
            <div className="flex items-center border border-[#EDE3D6] rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2.5" aria-label="Decrease"><Minus className="w-4 h-4" /></button>
              <span className="w-8 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="p-2.5" aria-label="Increase"><Plus className="w-4 h-4" /></button>
            </div>
            <button
              onClick={() => addToCart(product, qty)}
              className="flex-1 flex items-center justify-center gap-2 bg-[#80634D] text-[#FAF7F2] py-3.5 rounded-full font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] active:scale-[0.98] transition-all"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              aria-label="Wishlist"
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all ${wished ? "border-[#b3543f] bg-[#b3543f]/10" : "border-[#EDE3D6] hover:border-[#C6A46A]"}`}
            >
              <Heart className={`w-5 h-5 ${wished ? "fill-[#b3543f] text-[#b3543f] scale-110" : "text-[#80634D]"}`} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-xs text-[#6b5d4d] border-t border-[#EDE3D6] pt-6">
            <div className="flex flex-col items-center gap-1.5"><Truck className="w-5 h-5 text-[#C6A46A]" /> Free ship over ₹2,999</div>
            <div className="flex flex-col items-center gap-1.5"><RotateCcw className="w-5 h-5 text-[#C6A46A]" /> 7-day easy returns</div>
            <div className="flex flex-col items-center gap-1.5"><ShieldCheck className="w-5 h-5 text-[#C6A46A]" /> Quality checked</div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="font-serif text-3xl text-[#4a3a2c] mb-6">Customer Reviews</h2>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            {reviews.length === 0 && <p className="text-sm text-[#9c8d79]">No reviews yet — be the first!</p>}
            {reviews.map((r) => (
              <div key={r.id} className="bg-[#FFFDF9] border border-[#EDE3D6]/70 rounded-2xl p-5">
                <div className="flex text-[#C6A46A] mb-2">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "fill-current" : ""}`} />)}
                </div>
                <p className="text-sm text-[#4a3a2c] mb-2">"{r.comment}"</p>
                <p className="text-xs text-[#9c8d79]">{r.author}</p>
              </div>
            ))}
          </div>
          <form onSubmit={submitReview} className="bg-[#EDE3D6]/40 rounded-2xl p-6 h-fit space-y-3">
            <h3 className="font-serif text-xl text-[#4a3a2c]">Write a Review</h3>
            <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Your name" className="w-full px-4 py-2.5 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" required />
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: +e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
            </select>
            <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="What did you love about it?" rows={3} className="w-full px-4 py-2.5 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" required />
            <button className="w-full bg-[#80634D] text-[#FAF7F2] py-2.5 rounded-full text-sm font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">Submit Review</button>
          </form>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-3xl text-[#4a3a2c] mb-6">You May Also Love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      {!all && <div className="grid grid-cols-4 gap-5 mt-6">{Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>}
    </div>
  );
}
