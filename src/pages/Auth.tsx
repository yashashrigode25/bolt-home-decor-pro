import { useState } from "react";
import { Flower2, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useShop } from "@/lib/shop-context";

export function Auth() {
  const { user, toast } = useShop();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  if (user)
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <Flower2 className="w-10 h-10 text-[#C6A46A] mx-auto mb-4" />
        <h1 className="font-serif text-3xl text-[#4a3a2c] mb-2">Welcome back</h1>
        <p className="text-sm text-[#9c8d79] mb-8">Signed in as {user.email}</p>
        <div className="flex flex-col gap-3">
          <a href="#/cart" className="bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">View Cart</a>
          <a href="#/admin" className="text-sm text-[#80634D] underline underline-offset-4">Admin · Manage Product Images</a>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              toast("Signed out");
            }}
            className="text-sm text-[#80634D] underline underline-offset-4"
          >
            Sign out
          </button>
        </div>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (form.password.length < 6) return setErr("Password must be at least 6 characters");
    setBusy(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email: form.email, password: form.password });
      setBusy(false);
      if (error) return setErr(error.message);
      setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
      setBusy(false);
      if (error) return setErr("Incorrect email or password.");
      toast("Signed in — welcome home!");
    }
  };

  if (sent)
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <MailCheck className="w-14 h-14 text-[#A8AD91] mx-auto mb-5" />
        <h1 className="font-serif text-3xl text-[#4a3a2c] mb-3">Almost there</h1>
        <p className="text-sm text-[#9c8d79]">We've sent a confirmation link to {form.email}. Click it, then sign in below.</p>
        <button onClick={() => { setSent(false); setMode("signin"); }} className="mt-6 text-sm text-[#80634D] underline underline-offset-4">Back to sign in</button>
      </div>
    );

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <div className="bg-[#FFFDF9] border border-[#EDE3D6] rounded-3xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <Flower2 className="w-9 h-9 text-[#C6A46A] mx-auto mb-3" />
          <h1 className="font-serif text-3xl text-[#4a3a2c]">{mode === "signin" ? "Welcome Back" : "Create Account"}</h1>
          <p className="text-xs tracking-[0.25em] text-[#C6A46A] mt-1 uppercase">A Home Full of Love</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && (
            <input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
          )}
          <div>
            <input type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
          </div>
          <div>
            <input type="password" required placeholder="Password (min 6 characters)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
          </div>
          {err && <p className="text-xs text-[#b3543f]">{err}</p>}
          <button disabled={busy} className="w-full bg-[#80634D] text-[#FAF7F2] py-3 rounded-full font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>
        <p className="text-center text-sm text-[#6b5d4d] mt-6">
          {mode === "signin" ? "New to AAPULKI?" : "Already have an account?"}{" "}
          <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setErr(""); }} className="text-[#80634D] font-medium underline underline-offset-4">
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
