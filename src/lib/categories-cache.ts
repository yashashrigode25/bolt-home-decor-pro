import { useEffect, useState } from "react";
import { getCategories } from "@/lib/api";
import type { Category } from "@/lib/types";

let cache: Category[] = [];

export function useCategories() {
  const [cats, setCats] = useState<Category[]>(cache);
  useEffect(() => {
    if (cache.length) return;
    getCategories().then((c) => {
      cache = c;
      setCats(c);
    });
  }, []);
  return cats;
}
