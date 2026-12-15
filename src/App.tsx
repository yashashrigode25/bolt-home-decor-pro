import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Toasts } from "@/components/Toasts";
import { ShopProvider } from "@/lib/shop-context";
import { Home } from "@/pages/Home";
import { Shop } from "@/pages/Shop";
import { ProductDetail } from "@/pages/ProductDetail";
import { Wishlist } from "@/pages/Wishlist";
import { Cart } from "@/pages/Cart";
import { Auth } from "@/pages/Auth";
import { Contact } from "@/pages/Contact";
import { About } from "@/pages/About";
import { Admin } from "@/pages/Admin";

function parseHash() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query);
  const parts = path.split("/").filter(Boolean);
  return { parts, params };
}

function Routes() {
  const [route, setRoute] = useState(parseHash);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Direct URL access (e.g. /admin without a hash): normalize to hash routing
    if (!window.location.hash && window.location.pathname.length > 1) {
      window.location.replace(`#${window.location.pathname}${window.location.search}`);
    }
  }, []);

  useEffect(() => {
    const f = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const onSearch = (q: string) => {
    setSearch(q);
    if (q.trim()) {
      window.location.hash = `#/shop?q=${encodeURIComponent(q)}`;
      setRoute(parseHash());
    }
  };

  const [p0, p1] = route.parts;
  let page: React.ReactNode;
  if (!p0) page = <Home />;
  else if (p0 === "shop")
    page = (
      <Shop
        key={`${route.params.get("category") ?? ""}-${route.params.get("room") ?? ""}-${route.params.get("badge") ?? ""}-${route.params.get("q") ?? ""}`}
        filters={{
          category: route.params.get("category") ?? undefined,
          room: route.params.get("room") ?? undefined,
          badge: route.params.get("badge") ?? undefined,
          q: route.params.get("q") ?? undefined,
        }}
      />
    );
  else if (p0 === "product" && p1) page = <ProductDetail slug={p1} />;
  else if (p0 === "wishlist") page = <Wishlist />;
  else if (p0 === "cart") page = <Cart />;
  else if (p0 === "auth" || p0 === "account") page = <Auth />;
  else if (p0 === "contact") page = <Contact />;
  else if (p0 === "about") page = <About />;
  else if (p0 === "admin") page = <Admin />;
  else
    page = (
      <div className="max-w-xl mx-auto px-5 py-32 text-center">
        <h1 className="font-serif text-5xl text-[#4a3a2c] mb-4">404</h1>
        <p className="text-[#9c8d79] mb-8">This corner of the home doesn't exist yet.</p>
        <a href="#/" className="bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] transition-colors">Back Home</a>
      </div>
    );

  return (
    <ShopProvider>
      <Header onSearch={onSearch} />
      <main key={p0 ?? "home"} className="animate-fade min-h-[60vh]">
        {page}
      </main>
      <Footer />
      <Toasts />
      {/* keep search state referenced */}
      <span className="hidden">{search}</span>
    </ShopProvider>
  );
}

export default function App() {
  return <Routes />;
}
