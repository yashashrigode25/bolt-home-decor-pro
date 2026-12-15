import { useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Loader2 } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useShop } from "@/lib/shop-context";
import { formatINR } from "@/lib/utils";
import { placeOrder } from "@/lib/api";

export function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, toast } = useShop();
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subtotal = cart.reduce((s, i) => s + i.product.price_inr * i.qty, 0);
  const shipping = subtotal >= 2999 || subtotal === 0 ? 0 : 149;
  const total = subtotal + shipping;

  const checkout = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ""))) errs.phone = "Enter a valid 10-digit Indian mobile";
    if (form.address.trim().length < 10) errs.address = "Please enter your full delivery address";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setPlacing(true);
    const { data, error } = await placeOrder({
      items: cart.map((i) => ({ id: i.product.id, qty: i.qty })),
      total_inr: total,
      customer_name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
    });
    setPlacing(false);
    if (error) {
      toast("Could not place order. Please try again.");
      return;
    }
    setPlaced((data as { id: string }).id);
    clearCart();
  };

  if (placed)
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <CheckCircle2 className="w-16 h-16 text-[#A8AD91] mx-auto mb-6" />
        <h1 className="font-serif text-4xl text-[#4a3a2c] mb-3">Order Confirmed</h1>
        <p className="text-[#9c8d79] mb-2">Thank you, {form.name.split(" ")[0]}! Your order <span className="font-medium text-[#80634D]">#{placed.slice(0, 8)}</span> is being lovingly packed.</p>
        <p className="text-sm text-[#9c8d79] mb-8">We've sent a confirmation to {form.email}. Delivery in 5–7 working days.</p>
        <a href="#/shop" className="inline-block bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">Continue Shopping</a>
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "Cart" }]} />
      <h1 className="font-serif text-4xl text-[#4a3a2c] mt-4 mb-8">Shopping Cart</h1>
      {cart.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#EDE3D6] flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-[#C6A46A]" />
          </div>
          <p className="font-serif text-2xl text-[#4a3a2c]">Your cart is empty</p>
          <p className="text-sm text-[#9c8d79] max-w-sm">Beautiful rooms begin with a single piece. Find yours.</p>
          <a href="#/shop" className="mt-2 bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">Shop the Collection</a>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(({ product, qty }) => (
              <div key={product.id} className="flex gap-4 bg-[#FFFDF9] border border-[#EDE3D6]/70 rounded-2xl p-4">
                <a href={`#/product/${product.slug}`} className="w-24 h-24 rounded-xl overflow-hidden shrink-0">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </a>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-3">
                    <a href={`#/product/${product.slug}`} className="font-medium text-[#4a3a2c] hover:text-[#80634D] transition-colors line-clamp-1">{product.name}</a>
                    <button onClick={() => removeFromCart(product.id)} aria-label="Remove" className="text-[#9c8d79] hover:text-[#b3543f] transition-colors shrink-0"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <p className="text-xs text-[#9c8d79] mb-2">{product.category}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-[#EDE3D6] rounded-full text-sm">
                      <button onClick={() => updateQty(product.id, qty - 1)} className="p-2" aria-label="Decrease"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="w-7 text-center">{qty}</span>
                      <button onClick={() => updateQty(product.id, qty + 1)} className="p-2" aria-label="Increase"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="font-semibold text-[#4a3a2c]">{formatINR(product.price_inr * qty)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={checkout} className="h-fit bg-[#EDE3D6]/40 rounded-2xl p-6 space-y-3">
            <h3 className="font-serif text-2xl text-[#4a3a2c]">Checkout</h3>
            <div className="text-sm space-y-1.5 pb-3 border-b border-[#d8cdba]">
              <div className="flex justify-between"><span className="text-[#6b5d4d]">Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#6b5d4d]">Shipping</span><span>{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
              {shipping > 0 && <p className="text-[11px] text-[#9c8d79]">Add {formatINR(2999 - subtotal)} more for free shipping</p>}
              <div className="flex justify-between font-semibold text-base pt-1"><span>Total</span><span>{formatINR(total)}</span></div>
            </div>
            {[
              { k: "name", p: "Full name", t: "text" },
              { k: "email", p: "Email", t: "email" },
              { k: "phone", p: "Mobile number", t: "tel" },
            ].map(({ k, p, t }) => (
              <div key={k}>
                <input
                  type={t}
                  placeholder={p}
                  value={form[k as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]"
                />
                {errors[k] && <p className="text-[11px] text-[#b3543f] mt-1">{errors[k]}</p>}
              </div>
            ))}
            <div>
              <textarea
                placeholder="Full delivery address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]"
              />
              {errors.address && <p className="text-[11px] text-[#b3543f] mt-1">{errors.address}</p>}
            </div>
            <button disabled={placing} className="w-full bg-[#80634D] text-[#FAF7F2] py-3 rounded-full font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {placing && <Loader2 className="w-4 h-4 animate-spin" />}
              {placing ? "Placing order…" : `Place Order · ${formatINR(total)}`}
            </button>
            <p className="text-[11px] text-center text-[#9c8d79]">Cash on delivery & UPI accepted on confirmation call</p>
          </form>
        </div>
      )}
    </div>
  );
}
