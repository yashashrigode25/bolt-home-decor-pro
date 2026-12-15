import { CheckCircle } from "lucide-react";
import { useShop } from "@/lib/shop-context";

export function Toasts() {
  const { toasts } = useShop();
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2 bg-[#3a2f24] text-[#FAF7F2] px-5 py-2.5 rounded-full shadow-lg text-sm animate-toast"
        >
          <CheckCircle className="w-4 h-4 text-[#C6A46A]" />
          {t.message}
        </div>
      ))}
    </div>
  );
}
