import { supabase } from "@/lib/supabase";
import type { Category, Product, Review } from "@/lib/types";

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase.from("products").select("*").order("id");
  if (error) throw error;
  return data as Product[];
}

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from("categories").select("*").order("id");
  if (error) throw error;
  return data as Category[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
  return (data as Product) ?? null;
}

export async function getReviews(productId: number): Promise<Review[]> {
  const { data } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  return (data as Review[]) ?? [];
}

export async function addReview(productId: number, author: string, rating: number, comment: string) {
  const { error } = await supabase.from("reviews").insert({ product_id: productId, author, rating, comment });
  return error;
}

export async function placeOrder(payload: {
  items: { id: number; qty: number }[];
  total_inr: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
}) {
  const { data, error } = await supabase.from("orders").insert(payload).select("id").single();
  return { data, error };
}

export async function sendContact(name: string, email: string, message: string) {
  const { error } = await supabase.from("contact_messages").insert({ name, email, message });
  return error;
}

