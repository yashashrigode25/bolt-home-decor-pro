import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Star,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useShop } from "@/lib/shop-context";
import { supabase } from "@/lib/supabase";
import { getProducts } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import type { Product } from "@/lib/types";

const FALLBACK =
  "https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800";

type Pending = { file: File; preview: string; progress: number; status: "waiting" | "done" | "error"; url?: string };

export function Admin() {
  const { user, toast } = useShop();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    getProducts().then(setProducts).catch(() => setProducts([]));
  }, [user]);

  const pick = (p: Product) => {
    setSelected(p);
    setImages(p.images ?? []);
    setPending([]);
    setQuery("");
  };

  if (!user)
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <AlertCircle className="w-12 h-12 text-[#C6A46A] mx-auto mb-5" />
        <h1 className="font-serif text-3xl text-[#4a3a2c] mb-3">Admin Access</h1>
        <p className="text-sm text-[#9c8d79] mb-8">Please sign in with your admin account to manage product images.</p>
        <a href="#/auth" className="inline-block bg-[#80634D] text-[#FAF7F2] px-8 py-3 rounded-full text-sm hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors">
          Sign In
        </a>
      </div>
    );

  const uploadOne = async (item: Pending, index: number) => {
    const ext = item.file.name.split(".").pop() ?? "jpg";
    const path = `${selected!.slug}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from("products")
      .upload(path, item.file, { contentType: item.file.type });
    if (error) throw error;
    const { data } = supabase.storage.from("products").getPublicUrl(path);
    setPending((ps) =>
      ps.map((p, i) => (i === index ? { ...p, progress: 100, status: "done", url: data.publicUrl } : p))
    );
    return data.publicUrl;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length || !selected) return;
    const ok = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (ok.length < files.length) toast("Skipped some files — images only");
    const items: Pending[] = ok.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: "waiting",
    }));
    setPending((ps) => [...ps, ...items]);
    const start = pending.length;
    for (let i = 0; i < items.length; i++) {
      const idx = start + i;
      try {
        setPending((ps) => ps.map((p, j) => (j === idx ? { ...p, progress: 40 } : p)));
        const url = await uploadOne(items[i], idx);
        setImages((img) => [...img, url]);
      } catch {
        setPending((ps) => ps.map((p, j) => (j === idx ? { ...p, status: "error", progress: 100 } : p)));
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    const { error } = await supabase.from("products").update({ images }).eq("id", selected.id);
    setSaving(false);
    if (error) {
      toast("Could not save — make sure you're signed in as admin");
      return;
    }
    setProducts((ps) => (ps ?? []).map((p) => (p.id === selected.id ? { ...p, images } : p)));
    setSelected({ ...selected, images });
    toast("Images saved to the product");
  };

  const filtered = (products ?? []).filter(
    (p) => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-5 py-8">
      <Breadcrumbs trail={[{ label: "Admin" }, { label: "Product Images" }]} />
      <h1 className="font-serif text-4xl text-[#4a3a2c] mt-4 mb-1">Product Image Manager</h1>
      <p className="text-sm text-[#9c8d79] mb-8">Signed in as {user.email}</p>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Product picker */}
        <div className="lg:col-span-1">
          <div className="bg-[#FFFDF9] border border-[#EDE3D6]/70 rounded-2xl p-4 h-fit">
            <h2 className="font-serif text-xl text-[#4a3a2c] mb-3">1 · Choose a Product</h2>
            <div className="flex items-center bg-[#EDE3D6]/60 rounded-full px-3 py-2 mb-3">
              <Search className="w-4 h-4 text-[#80634D]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="bg-transparent outline-none text-sm px-2 flex-1 min-w-0"
              />
            </div>
            <div className="max-h-[480px] overflow-y-auto divide-y divide-[#EDE3D6]/70 -mx-1">
              {products === null &&
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex gap-3 p-3 animate-pulse">
                    <div className="w-12 h-12 rounded-lg bg-[#EDE3D6]" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-3 bg-[#EDE3D6] rounded w-3/4" />
                      <div className="h-3 bg-[#EDE3D6] rounded w-1/3" />
                    </div>
                  </div>
                ))}
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => pick(p)}
                  className={`w-full flex items-center gap-3 p-3 text-left hover:bg-[#FAF7F2] transition-colors ${selected?.id === p.id ? "bg-[#EDE3D6]/60" : ""}`}
                >
                  <img src={p.images[0] ?? FALLBACK} alt="" onError={(e) => (e.currentTarget.src = FALLBACK)} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#4a3a2c] truncate">{p.name}</p>
                    <p className="text-xs text-[#9c8d79]">{formatINR(p.price_inr)} · {p.images.length} images</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Editor */}
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="border-2 border-dashed border-[#EDE3D6] rounded-3xl py-24 text-center bg-[#FFFDF9]/60">
              <ImagePlus className="w-10 h-10 text-[#C6A46A] mx-auto mb-4" />
              <p className="font-serif text-2xl text-[#4a3a2c] mb-1">Select a product to manage its photos</p>
              <p className="text-sm text-[#9c8d79]">Upload from your computer, preview, then save.</p>
            </div>
          ) : (
            <div className="bg-[#FFFDF9] border border-[#EDE3D6]/70 rounded-2xl p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-serif text-xl text-[#4a3a2c]">2 · Images for “{selected.name}”</h2>
                  <p className="text-xs text-[#9c8d79] mt-0.5">First image becomes the main photo. Changes apply when you save.</p>
                </div>
                <button
                  onClick={save}
                  disabled={saving || pending.some((p) => p.status === "waiting" || p.status === "error")}
                  className="shrink-0 inline-flex items-center gap-2 bg-[#80634D] text-[#FAF7F2] px-6 py-2.5 rounded-full text-sm font-medium hover:bg-[#C6A46A] hover:text-[#3a2f24] transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? "Saving…" : "Save Images"}
                </button>
              </div>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => inputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed rounded-2xl py-8 text-center transition-colors ${dragOver ? "border-[#C6A46A] bg-[#EDE3D6]/40" : "border-[#EDE3D6] hover:border-[#C6A46A]"}`}
              >
                <ImagePlus className="w-8 h-8 text-[#C6A46A] mx-auto mb-2" />
                <p className="text-sm text-[#4a3a2c] font-medium">Drag images here or click to browse</p>
                <p className="text-xs text-[#9c8d79] mt-1">JPG, PNG or WebP · multiple files welcome</p>
                <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
              </div>

              {/* Pending uploads */}
              {pending.length > 0 && (
                <div className="mt-4 space-y-3">
                  {pending.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 bg-[#FAF7F2] rounded-xl p-3">
                      <img src={p.preview} alt="" className="w-14 h-14 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-xs text-[#4a3a2c] truncate">{p.file.name}</p>
                          {p.status === "done" && <CheckCircle2 className="w-4 h-4 text-[#A8AD91] shrink-0" />}
                          {p.status === "error" && <AlertCircle className="w-4 h-4 text-[#b3543f] shrink-0" />}
                          {p.status === "waiting" && <button onClick={() => setPending((ps) => ps.filter((_, j) => j !== i))}><X className="w-4 h-4 text-[#9c8d79]" /></button>}
                        </div>
                        {p.status === "error" ? (
                          <p className="text-[11px] text-[#b3543f]">Upload failed — check connection and retry</p>
                        ) : (
                          <div className="h-1.5 bg-[#EDE3D6] rounded-full overflow-hidden">
                            <div className="h-full bg-[#C6A46A] transition-all duration-300" style={{ width: `${p.progress}%` }} />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Current images */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {images.map((src, i) => (
                  <div key={src} className="relative group rounded-xl overflow-hidden aspect-square bg-[#EDE3D6]">
                    <img src={src} alt="" onError={(e) => (e.currentTarget.src = FALLBACK)} className="w-full h-full object-cover" />
                    {i === 0 && (
                      <span className="absolute top-2 left-2 flex items-center gap-1 bg-[#80634D]/90 text-white text-[10px] px-2 py-0.5 rounded-full">
                        <Star className="w-3 h-3 fill-current" /> Main
                      </span>
                    )}
                    <div className="absolute inset-0 bg-[#2b2015]/0 group-hover:bg-[#2b2015]/40 transition-colors flex items-center justify-center gap-2">
                      {i !== 0 && (
                        <button
                          onClick={() => setImages((img) => { const n = [...img]; const [m] = n.splice(i, 1); n.unshift(m); return n; })}
                          className="opacity-0 group-hover:opacity-100 bg-white text-[#4a3a2c] text-[11px] px-3 py-1.5 rounded-full transition-opacity"
                        >
                          Make main
                        </button>
                      )}
                      <button
                        onClick={() => setImages((img) => img.filter((_, j) => j !== i))}
                        aria-label="Delete image"
                        className="opacity-0 group-hover:opacity-100 bg-white text-[#b3543f] w-8 h-8 rounded-full flex items-center justify-center transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {images.length === 0 && pending.every((p) => p.status !== "done") && (
                  <p className="col-span-full text-sm text-[#9c8d79] text-center py-6">No images yet — upload some above.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
