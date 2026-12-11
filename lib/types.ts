export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  active: boolean;
  created_at: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};
