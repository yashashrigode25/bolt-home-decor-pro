export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  room: string;
  description: string;
  price_inr: number;
  mrp_inr: number;
  rating: number;
  reviews: number;
  badge: string | null;
  images: string[];
  in_stock: boolean;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  image: string;
  description: string;
};

export type Review = {
  id: string;
  product_id: number;
  author: string;
  rating: number;
  comment: string;
  created_at: string;
};
