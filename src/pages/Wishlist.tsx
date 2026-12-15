import { Heart } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useShop } from "@/lib/shop-context";

export function Wishlist() {
  const { wishlist } = useShop();
  return (
    <div className="max-w-7xl mx-auto px-5 py-8 min-h-[50vh]">
      <Breadcrumbs trail={[{ label: "Wishlist" }]} />
      <h1 className="font-serif text-4xl text-[#4a3a2c] mt-4 mb-8">My Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#EDE3D6] flex items-center justify-center">
            <Heart className="w-8 h-8 text-[#C6A46A]" />
          </div>
          <p className="font-serif text-2xl text-[#4a3a2c]">Your wishlist is empty</p>
          <p className="text-sm text-[#9c8d79] max-w-sm">Tap the heart on any piece you love and it will be saved here for later.</p>
          <a href="#/shop" className="mt-2 bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">
            Start Exploring
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlist.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
