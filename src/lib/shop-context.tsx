import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export type CartItem = { product: Product; qty: number };

type Toast = { id: number; message: string };

type ShopCtx = {
  user: { email: string } | null;
  cart: CartItem[];
  cartCount: number;
  wishlist: Product[];
  toasts: Toast[];
  addToCart: (p: Product, qty?: number) => void;
  updateQty: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  toggleWishlist: (p: Product) => void;
  inWishlist: (productId: number) => boolean;
  toast: (message: string) => void;
};

const Ctx = createContext<ShopCtx | null>(null);

function loadSessionId(key: string) {
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sessionId] = useState(() => loadSessionId("aapulki_cart_session"));
  const [wishId] = useState(() => loadSessionId("aapulki_wish_session"));

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) =>
      setUser(data.session?.user ? { email: data.session.user.email! } : null)
    );
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ? { email: session.user.email! } : null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const toast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const persist = useCallback(
    async (table: "carts" | "wishlists", rows: unknown) => {
      const sid = table === "carts" ? sessionId : wishId;
      await supabase
        .from(table)
        .upsert({ id: sid, items: rows as never }, { onConflict: "id" });
    },
    [sessionId, wishId]
  );

  // hydrate cart + wishlist from db
  useEffect(() => {
    (async () => {
      const [cartRes, wishRes, prodRes] = await Promise.all([
        supabase.from("carts").select("items").eq("id", sessionId).maybeSingle(),
        supabase.from("wishlists").select("items").eq("id", wishId).maybeSingle(),
        supabase.from("products").select("*"),
      ]);
      const products: Product[] = prodRes.data ?? [];
      const cartItems = (cartRes.data?.items ?? []) as { id: number; qty: number }[];
      setCart(
        cartItems
          .map((i) => ({ product: products.find((p) => p.id === i.id), qty: i.qty }))
          .filter((x): x is CartItem => !!x.product)
      );
      const wishIds = (wishRes.data?.items ?? []) as number[];
      setWishlist(products.filter((p) => wishIds.includes(p.id)));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addToCart = useCallback(
    (p: Product, qty = 1) => {
      setCart((c) => {
        const next =
          c.find((i) => i.product.id === p.id)
            ? c.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + qty } : i))
            : [...c, { product: p, qty }];
        persist("carts", next.map((i) => ({ id: i.product.id, qty: i.qty })));
        return next;
      });
      toast(`${p.name} added to cart`);
    },
    [persist, toast]
  );

  const updateQty = useCallback(
    (productId: number, qty: number) => {
      setCart((c) => {
        const next =
          qty <= 0
            ? c.filter((i) => i.product.id !== productId)
            : c.map((i) => (i.product.id === productId ? { ...i, qty } : i));
        persist("carts", next.map((i) => ({ id: i.product.id, qty: i.qty })));
        return next;
      });
    },
    [persist]
  );

  const removeFromCart = useCallback(
    (productId: number) => {
      setCart((c) => {
        const next = c.filter((i) => i.product.id !== productId);
        persist("carts", next.map((i) => ({ id: i.product.id, qty: i.qty })));
        return next;
      });
      toast("Removed from cart");
    },
    [persist, toast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    persist("carts", []);
  }, [persist]);

  const toggleWishlist = useCallback(
    (p: Product) => {
      setWishlist((w) => {
        const has = w.some((x) => x.id === p.id);
        const next = has ? w.filter((x) => x.id !== p.id) : [...w, p];
        persist("wishlists", next.map((x) => x.id));
        toast(has ? "Removed from wishlist" : "Added to wishlist");
        return next;
      });
    },
    [persist, toast]
  );

  const inWishlist = useCallback(
    (productId: number) => wishlist.some((x) => x.id === productId),
    [wishlist]
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  return (
    <Ctx.Provider
      value={{
        user,
        cart,
        cartCount,
        wishlist,
        toasts,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        inWishlist,
        toast,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
