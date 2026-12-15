import { useState } from "react";
import { MapPin, Mail, Phone, Send, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { sendContact } from "@/lib/api";
import { useShop } from "@/lib/shop-context";

export function Contact() {
  const { toast } = useShop();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const err = await sendContact(form.name, form.email, form.message);
    setSending(false);
    if (err) return toast("Could not send. Please try again.");
    setSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "Contact Us" }]} />
      <div className="grid lg:grid-cols-2 gap-12 mt-6">
        <div>
          <h1 className="font-serif text-4xl text-[#4a3a2c] mb-3">We'd Love to Hear From You</h1>
          <p className="text-[#6b5d4d] text-sm leading-relaxed mb-8 max-w-md">
            Questions about an order, a piece, or styling your space? Our studio team replies within one working day.
          </p>
          <div className="space-y-5">
            {[
              { icon: MapPin, t: "The Studio", d: "12 Karigar Lane, Jaipur 302001, Rajasthan, India" },
              { icon: Mail, t: "Email", d: "hello@aapulki.in" },
              { icon: Phone, t: "Call / WhatsApp", d: "+91 98290 00000" },
              { icon: Clock, t: "Studio Hours", d: "Monday – Saturday, 10am – 7pm IST" },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex gap-4">
                <div className="w-11 h-11 rounded-full bg-[#EDE3D6] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#80634D]" />
                </div>
                <div>
                  <p className="font-medium text-[#4a3a2c] text-sm">{t}</p>
                  <p className="text-sm text-[#9c8d79]">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#EDE3D6]/40 rounded-3xl p-8 h-fit">
          {sent ? (
            <div className="text-center py-10">
              <Send className="w-10 h-10 text-[#A8AD91] mx-auto mb-4" />
              <h2 className="font-serif text-2xl text-[#4a3a2c] mb-2">Message Sent</h2>
              <p className="text-sm text-[#9c8d79]">Thank you, {form.name.split(" ")[0]}. We'll write back within a day.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="font-serif text-2xl text-[#4a3a2c]">Send a Message</h2>
              <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
              <textarea required rows={5} placeholder="How can we help?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#EDE3D6] bg-white text-sm outline-none focus:border-[#C6A46A]" />
              <button disabled={sending} className="w-full bg-[#80634D] text-[#FAF7F2] py-3 rounded-full font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors disabled:opacity-60">
                {sending ? "Sending…" : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
