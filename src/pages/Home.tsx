import { useEffect, useState } from "react";
import { ArrowRight, Truck, ShieldCheck, Recycle, Sparkles } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { getProducts } from "@/lib/api";
import { useCategories } from "@/lib/categories-cache";
import { ROOMS, ROOM_IMAGES } from "@/lib/rooms";
import type { Product } from "@/lib/types";

const SLIDES = [
  {
    img: "https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=1600",
    kicker: "HOME DECOR • FURNITURE • LIVING • LIFESTYLE",
    title: "A Home Full of Love",
    sub: "Handcrafted decor from India's finest artisan clusters — warm, timeless, and made just for your space.",
  },
  {
    img: "https://images.pexels.com/photos/6920617/pexels-photo-6920617.jpeg?auto=compress&cs=tinysrgb&w=1600",
    kicker: "THE FESTIVE EDIT",
    title: "Gather in Golden Light",
    sub: "Brass, candles and table styling that turn every dinner into a celebration.",
  },
  {
    img: "https://images.pexels.com/photos/7445031/pexels-photo-7445031.jpeg?auto=compress&cs=tinysrgb&w=1600",
    kicker: "THE BEDROOM COLLECTION",
    title: "Slow Mornings, Soft Evenings",
    sub: "Linen lamps, plush cushions and quiet corners to end your day beautifully.",
  },
];

export function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const cats = useCategories();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    getProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  const s = SLIDES[slide];
  const bestsellers = products?.filter((p) => p.badge === "BESTSELLER" || p.badge === "NEW").slice(0, 8);
  const sale = products?.filter((p) => p.badge === "SALE").slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[78vh] min-h-[480px] overflow-hidden">
        {SLIDES.map((sl, i) => (
          <img
            key={i}
            src={sl.img}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === slide ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#2b2015]/70 via-[#2b2015]/30 to-transparent" />
        <div className="relative h-full max-w-7xl mx-auto px-5 flex items-center">
          <div key={slide} className="max-w-xl text-[#FAF7F2] animate-fadeUp">
            <p className="text-[11px] tracking-[0.35em] text-[#C6A46A] uppercase mb-4">{s.kicker}</p>
            <h1 className="font-serif text-5xl md:text-6xl leading-[1.1] mb-5">{s.title}</h1>
            <p className="text-base text-[#f0e8dc] mb-8 max-w-md">{s.sub}</p>
            <div className="flex gap-4">
              <a href="#/shop" className="inline-flex items-center gap-2 bg-[#C6A46A] text-[#3a2f24] font-medium px-8 py-3 rounded-full hover:bg-[#d4b678] hover:gap-3 transition-all">
                Shop the Collection <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#/shop?badge=SALE" className="hidden sm:inline-flex items-center px-8 py-3 rounded-full border border-[#FAF7F2]/60 hover:bg-[#FAF7F2]/10 transition-colors">
                Explore Sale
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-8 bg-[#C6A46A]" : "w-3 bg-white/50"}`} />
          ))}
        </div>
      </section>

      {/* PROMO BANNERS */}
      <section className="max-w-7xl mx-auto px-5 py-12 grid md:grid-cols-2 gap-5">
        <Reveal className="relative rounded-2xl overflow-hidden h-56 group">
          <img src="https://images.pexels.com/photos/8318193/pexels-photo-8318193.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Cushions" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b2015]/70 to-transparent" />
          <div className="relative p-7 h-full flex flex-col justify-center text-[#FAF7F2]">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#C6A46A] mb-2">Limited Time</p>
            <h3 className="font-serif text-2xl mb-3">Flat 25% off on Cushions</h3>
            <a href="#/shop?category=Cushions" className="text-xs tracking-widest uppercase border-b border-[#C6A46A] w-fit pb-0.5 hover:text-[#C6A46A] transition-colors">Shop Now</a>
          </div>
        </Reveal>
        <Reveal delay={100} className="relative rounded-2xl overflow-hidden h-56 group">
          <img src="https://images.pexels.com/photos/6186828/pexels-photo-6186828.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Kitchen" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b2015]/70 to-transparent" />
          <div className="relative p-7 h-full flex flex-col justify-center text-[#FAF7F2]">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#C6A46A] mb-2">New Arrivals</p>
            <h3 className="font-serif text-2xl mb-3">The Kitchen & Dining Edit</h3>
            <a href="#/shop?category=Kitchen+%26+Dining" className="text-xs tracking-widest uppercase border-b border-[#C6A46A] w-fit pb-0.5 hover:text-[#C6A46A] transition-colors">Discover</a>
          </div>
        </Reveal>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-5 py-12">
        <Reveal><h2 className="font-serif text-4xl text-center text-[#4a3a2c] mb-2">Shop by Category</h2>
        <p className="text-[#9c8d79] text-center mb-10 text-sm">Twelve crafts. One home.</p></Reveal>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {cats.length
            ? cats.map((c, i) => (
                <Reveal key={c.slug} delay={i * 50}>
                  <a href={`#/shop?category=${encodeURIComponent(c.name)}`} className="group block text-center">
                    <div className="rounded-2xl overflow-hidden aspect-square mb-3 shadow-sm">
                      <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <p className="text-sm text-[#4a3a2c] group-hover:text-[#80634D] transition-colors">{c.name}</p>
                  </a>
                </Reveal>
              ))
            : Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-square rounded-2xl bg-[#EDE3D6] animate-pulse" />)}
        </div>
      </section>

      {/* ROOMS */}
      <section className="bg-[#EDE3D6]/50 py-14">
        <div className="max-w-7xl mx-auto px-5">
          <Reveal><h2 className="font-serif text-4xl text-center text-[#4a3a2c] mb-10">Shop by Room</h2></Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {ROOMS.map((r, i) => (
              <Reveal key={r} delay={i * 60}>
                <a href={`#/shop?room=${encodeURIComponent(r)}`} className="group relative block rounded-2xl overflow-hidden aspect-[3/4] shadow-sm">
                  <img src={ROOM_IMAGES[r]} alt={r} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2b2015]/75 via-transparent" />
                  <span className="absolute bottom-4 inset-x-2 text-center text-[#FAF7F2] font-serif text-lg">{r}</span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="max-w-7xl mx-auto px-5 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-4xl text-[#4a3a2c]">Loved by Homes Like Yours</h2>
            <p className="text-[#9c8d79] text-sm mt-1">Our bestselling pieces, hand-picked this season.</p>
          </div>
          <a href="#/shop" className="hidden sm:inline-flex items-center gap-1 text-sm text-[#80634D] hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </a>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {bestsellers
            ? bestsellers.map((p) => <ProductCard key={p.id} product={p} />)
            : Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      </section>

      {/* SALE STRIP */}
      {sale && sale.length > 0 && (
        <section className="bg-[#4a3a2c] py-14">
          <div className="max-w-7xl mx-auto px-5">
            <div className="flex items-end justify-between mb-8">
              <h2 className="font-serif text-4xl text-[#FAF7F2]">On Sale Now</h2>
              <a href="#/shop?badge=SALE" className="text-sm text-[#C6A46A] hover:text-[#d4b678] transition-colors">See all</a>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {sale.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* VALUE PROPS */}
      <section className="max-w-7xl mx-auto px-5 py-14 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
        {[
          { icon: Truck, t: "Free Shipping", d: "On orders above ₹2,999" },
          { icon: ShieldCheck, t: "Secure Payments", d: "UPI, cards & COD" },
          { icon: Recycle, t: "Natural Materials", d: "Wood, brass, cotton, clay" },
          { icon: Sparkles, t: "Artisan Made", d: "Crafted by hand, every time" },
        ].map(({ icon: Icon, t, d }, i) => (
          <Reveal key={t} delay={i * 60} className="flex flex-col items-center gap-2">
            <Icon className="w-7 h-7 text-[#C6A46A]" />
            <p className="font-medium text-[#4a3a2c]">{t}</p>
            <p className="text-xs text-[#9c8d79]">{d}</p>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
