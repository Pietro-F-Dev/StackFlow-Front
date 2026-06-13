import { api } from "./api";
import {
  paginatedProductsSchema,
  productSchema,
  type PaginatedProducts,
  type Product,
  type ProductInput,
} from "@/schemas/product";

export interface ProductsQuery {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  active?: boolean;
}

export async function listProducts(params: ProductsQuery = {}): Promise<PaginatedProducts> {
  const { data } = await api.get("/products", { params });
  return paginatedProductsSchema.parse(data);
}

export async function listLowStock(): Promise<Product[]> {
  const { data } = await api.get("/products/low-stock");
  return productSchema.array().parse(data.data);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data } = await api.post("/products", input);
  return productSchema.parse(data);
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
  const { data } = await api.put(`/products/${id}`, input);
  return productSchema.parse(data);
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`/products/${id}`);
}
