import { Flower2, Instagram, Facebook, Twitter, Mail, MapPin, Phone } from "lucide-react";
import { useCategories } from "@/lib/categories-cache";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function Footer() {
  const CATEGORIES = useCategories();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const { error } = await supabase.from("newsletter_subscribers").insert({ email });
    if (error) {
      if (error.code === "23505") setDone(true);
      else setErr("Something went wrong. Please try again.");
    } else {
      setDone(true);
    }
  };

  return (
    <footer className="bg-[#4a3a2c] text-[#EDE3D6]">
      <div className="max-w-7xl mx-auto px-5 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Flower2 className="w-6 h-6 text-[#C6A46A]" />
            <span className="font-serif text-2xl tracking-[0.18em]">AAPULKI</span>
          </div>
          <p className="text-xs tracking-[0.3em] text-[#C6A46A] mb-4">A HOME FULL OF LOVE</p>
          <p className="text-sm text-[#d9cdbb] leading-relaxed max-w-xs">
            Handcrafted decor from India's finest artisan clusters — made slowly, made to last, made with love.
          </p>
          <div className="flex gap-4 mt-5">
            <Instagram className="w-5 h-5 cursor-pointer hover:text-[#C6A46A] transition-colors" />
            <Facebook className="w-5 h-5 cursor-pointer hover:text-[#C6A46A] transition-colors" />
            <Twitter className="w-5 h-5 cursor-pointer hover:text-[#C6A46A] transition-colors" />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-widest uppercase text-[#C6A46A] mb-4">Shop</h4>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <a href={`#/shop?category=${encodeURIComponent(c.name)}`} className="hover:text-[#C6A46A] transition-colors">
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-widest uppercase text-[#C6A46A] mb-4">Get in Touch</h4>
          <ul className="space-y-3 text-sm text-[#d9cdbb]">
            <li className="flex gap-3"><MapPin className="w-4 h-4 shrink-0 mt-0.5" /> 12 Karigar Lane, Jaipur 302001, Rajasthan</li>
            <li className="flex gap-3"><Mail className="w-4 h-4 shrink-0 mt-0.5" /> hello@aapulki.in</li>
            <li className="flex gap-3"><Phone className="w-4 h-4 shrink-0 mt-0.5" /> +91 98290 00000 (10am–7pm)</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold tracking-widest uppercase text-[#C6A46A] mb-4">The AAPULKI Letter</h4>
          {done ? (
            <p className="text-sm text-[#A8AD91]">You're in! Welcome to the family.</p>
          ) : (
            <form onSubmit={subscribe} className="flex flex-col gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="px-4 py-2.5 rounded-full bg-[#5a4836] text-[#FAF7F2] placeholder:text-[#b8a68f] text-sm outline-none focus:ring-2 focus:ring-[#C6A46A]"
              />
              <button className="bg-[#C6A46A] text-[#3a2f24] text-sm font-medium py-2.5 rounded-full hover:bg-[#d4b678] transition-colors">
                Subscribe — get 10% off
              </button>
              {err && <p className="text-xs text-[#e2a894]">{err}</p>}
            </form>
          )}
        </div>
      </div>
      <div className="border-t border-[#5a4836] py-5 text-center text-xs text-[#b8a68f]">
        © {new Date().getFullYear()} AAPULKI • Home Decor • Furniture • Living • Lifestyle. All rights reserved.
      </div>
    </footer>
  );
}
