import { useEffect, useRef, useState } from "react";
import { Heart, Search, ShoppingBag, User, ChevronDown } from "lucide-react";
import { useShop } from "@/lib/shop-context";
import { useCategories } from "@/lib/categories-cache";
import { ROOMS } from "@/lib/rooms";

const NAV = [
  { label: "Home", href: "#/" },
  { label: "Shop", href: "#/shop" },
  { label: "Collections", href: "#/shop", mega: "collections" },
  { label: "Categories", href: "#/shop", mega: "categories" },
  { label: "About Us", href: "#/about" },
  { label: "Contact Us", href: "#/contact" },
];

export function Header({ onSearch }: { onSearch: (q: string) => void }) {
  const { cartCount, wishlist, user } = useShop();
  const CATEGORIES = useCategories();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);

  const enter = (k: string) => {
    clearTimeout(closeTimer.current);
    setOpen(k);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(q);
    setMobile(false);
  };

  return (
    <header className={`sticky top-0 z-50 transition-shadow ${scrolled ? "shadow-md" : "shadow-none"} bg-[#FAF7F2]/95 backdrop-blur`}>
      {/* announcement marquee */}
      <div className="bg-[#80634D] text-[#FAF7F2] text-xs tracking-widest py-2 overflow-hidden whitespace-nowrap marquee">
        <span className="marquee-content">
          FREE SHIPPING ON ORDERS ABOVE ₹2,999 &nbsp;•&nbsp; A HOME FULL OF LOVE &nbsp;•&nbsp; NEW COLLECTION — THE WINTER EDIT &nbsp;•&nbsp; EASY 7-DAY RETURNS
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <a href="#/" className="flex flex-col leading-none shrink-0">
          <span className="font-serif text-2xl tracking-[0.18em] text-[#4a3a2c]">AAPULKI</span>
          <span className="text-[9px] tracking-[0.3em] text-[#C6A46A] mt-0.5">A HOME FULL OF LOVE</span>
        </a>

        <nav className="hidden lg:flex items-center gap-7 text-sm" onMouseLeave={leave}>
          {NAV.map((n) => (
            <div key={n.label} className="relative" onMouseEnter={() => n.mega && enter(n.mega)}>
              <a
                href={n.href}
                onClick={() => setOpen(null)}
                className="flex items-center gap-1 py-6 text-[#4a3a2c] hover:text-[#80634D] transition-colors"
              >
                {n.label}
                {n.mega && <ChevronDown className="w-3.5 h-3.5 mt-0.5" />}
              </a>
            </div>
          ))}

          {/* Mega menus */}
          {open === "categories" && (
            <div onMouseEnter={() => enter("categories")} className="absolute left-0 right-0 top-full bg-[#FFFDF9] border-t border-[#EDE3D6] shadow-xl">
              <div className="max-w-7xl mx-auto px-5 py-8 grid grid-cols-4 gap-x-8 gap-y-3">
                {CATEGORIES.map((c) => (
                  <a key={c.slug} href={`#/shop?category=${encodeURIComponent(c.name)}`} onClick={() => setOpen(null)} className="group flex items-center gap-3 p-2 rounded-lg hover:bg-[#FAF7F2] transition-colors">
                    <img src={c.image} alt="" className="w-11 h-11 rounded-lg object-cover" />
                    <div>
                      <p className="text-sm font-medium text-[#4a3a2c] group-hover:text-[#80634D]">{c.name}</p>
                      <p className="text-[11px] text-[#9c8d79] line-clamp-1">{c.description}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
          {open === "collections" && (
            <div onMouseEnter={() => enter("collections")} className="absolute left-0 right-0 top-full bg-[#FFFDF9] border-t border-[#EDE3D6] shadow-xl">
              <div className="max-w-7xl mx-auto px-5 py-8 grid grid-cols-7 gap-4">
                {ROOMS.map((r) => (
                  <a key={r} href={`#/shop?room=${encodeURIComponent(r)}`} onClick={() => setOpen(null)} className="group">
                    <div className="aspect-square rounded-xl overflow-hidden mb-2">
                      <img src={`https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=300`} alt={r} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <p className="text-xs text-center text-[#4a3a2c] group-hover:text-[#80634D]">{r}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={submitSearch} className="hidden md:flex items-center bg-[#EDE3D6]/60 rounded-full px-3 py-1.5">
            <Search className="w-4 h-4 text-[#80634D]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search decor…"
              className="bg-transparent outline-none text-sm px-2 w-32 lg:w-40 placeholder:text-[#9c8d79]"
            />
          </form>
          <a href="#/wishlist" aria-label="Wishlist" className="relative p-2 hover:text-[#80634D] transition-colors">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && <span className="absolute -top-0.5 -right-0.5 bg-[#C6A46A] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{wishlist.length}</span>}
          </a>
          <a href={user ? "#/account" : "#/auth"} aria-label="Account" className="p-2 hover:text-[#80634D] transition-colors">
            <User className="w-5 h-5" />
          </a>
          <a href="#/cart" aria-label="Cart" className="relative p-2 hover:text-[#80634D] transition-colors">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 bg-[#80634D] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pop">{cartCount}</span>}
          </a>
          <button className="lg:hidden p-2" onClick={() => setMobile(!mobile)} aria-label="Menu">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              {mobile ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {mobile && (
        <div className="lg:hidden border-t border-[#EDE3D6] bg-[#FFFDF9] px-5 py-4">
          <form onSubmit={submitSearch} className="flex items-center bg-[#EDE3D6]/60 rounded-full px-3 py-2 mb-4">
            <Search className="w-4 h-4 text-[#80634D]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search decor…" className="bg-transparent outline-none text-sm px-2 flex-1" />
          </form>
          <div className="flex flex-col gap-3">
            {NAV.map((n) => (
              <a key={n.label} href={n.href} onClick={() => setMobile(false)} className="text-sm text-[#4a3a2c] py-1">
                {n.label}
              </a>
            ))}
            <div className="pt-2 border-t border-[#EDE3D6]">
              <p className="text-[11px] tracking-widest uppercase text-[#9c8d79] my-2">Categories</p>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <a key={c.slug} href={`#/shop?category=${encodeURIComponent(c.name)}`} onClick={() => setMobile(false)} className="text-xs py-1 text-[#4a3a2c]">
                    {c.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
