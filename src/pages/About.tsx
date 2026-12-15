import { Leaf, HandHeart, Hammer } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Reveal } from "@/components/Reveal";

export function About() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "About Us" }]} />
      <Reveal className="mt-6 rounded-3xl overflow-hidden h-72 md:h-96 relative">
        <img src="https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="AAPULKI styled interior" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2b2015]/70 to-transparent flex items-end p-8">
          <div className="text-[#FAF7F2]">
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#C6A46A] mb-2">Our Story</p>
            <h1 className="font-serif text-4xl md:text-5xl">A Home Full of Love</h1>
          </div>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-2 gap-10 py-12">
        <Reveal>
          <h2 className="font-serif text-3xl text-[#4a3a2c] mb-4">Born in a Jaipur studio</h2>
          <p className="text-[#6b5d4d] leading-relaxed mb-4 text-[15px]">
            AAPULKI began with a simple belief: the objects we live with should carry a story. We work directly with
            artisan families across Rajasthan, Uttar Pradesh and Gujarat — potters, block printers, metalsmiths and
            weavers who have practised their craft for generations.
          </p>
          <p className="text-[#6b5d4d] leading-relaxed text-[15px]">
            Every vase, cushion and lamp is made slowly, in small batches, from natural materials. When it reaches your
            home, it carries the hands that made it.
          </p>
        </Reveal>
        <div className="space-y-6">
          {[
            { icon: Hammer, t: "Handcrafted, always", d: "No factory lines. Every piece is finished by hand, which means no two are exactly alike." },
            { icon: Leaf, t: "Gentle on the earth", d: "Natural materials, plastic-free packaging, and small batches to avoid waste." },
            { icon: HandHeart, t: "Fair to artisans", d: "We pay above fair-trade rates and share every product's origin honestly." },
          ].map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 80} className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-[#EDE3D6] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#80634D]" />
              </div>
              <div>
                <h3 className="font-medium text-[#4a3a2c] mb-1">{t}</h3>
                <p className="text-sm text-[#9c8d79] leading-relaxed">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
