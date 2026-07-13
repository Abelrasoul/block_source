export interface ProvidersParamsType {
  city_id?: string;
  min_rating?: string;
  min_price?: string;
  max_price?: string;
  sort_by?: "rating" | "price" | "distance";
  sort_order?: "asc" | "desc";
  page?: string;
  per_page?: string;
  latitude?: number | null;
  longitude?: number | null;
  search?: string;
}

export interface ProductsParamsType {
  search?: string;
  category_id?: string;
  sort_by?: string;
  sort_order?: string;
  dimension_id?: string;
  latitude?: string;
  longitude?: string;
}

export interface ProviderType {
  id: number;
  name: string;
  business_name: string;
  description: string;
  logo: string;
  city: {
    id: number;
    name: string;
  };
  address: string;
  phone: string;
  rating: {
    average: number;
    total_reviews: number;
  };
  distance: {
    value_km: number;
    human: string;
  };
  latitude: number;
  longitude: number;
  products_count: number;
}

export interface ProductType {
  id: number;
  provider_id: number;
  product_id: null | number;
  is_custom: boolean;
  name: string;
  description: string;
  image: string;
  sku: string;
  type: "direct" | "faq";
  category: {
    id: number;
    name: string;
  };
  price: number;
  is_available: boolean;
  dimensions: {
    height: string;
    width: string;
    depth: string;
    label: string;
  };
  notes: string;
  in_cart: boolean;
  cart_id?: number;
  cart_quantity: number;
}
