import { client } from "@/core/ClientConnection";
import {
  GET_PRODUCTS,
  GET_PRODUCT_DETAILS,
  GET_PRODUCT_DIMENSIONS,
  GET_PROVIDERS,
  GET_PROVIDER_DETAILS,
  GET_PROVIDER_PRODUCTS,
  GET_PROVIDER_RATES
} from "../APIs";
import { ProductsParamsType, ProvidersParamsType } from "./Types";

const getProviders = async (params: ProvidersParamsType | null) =>
  await client().get(GET_PROVIDERS(params));

const getProviderRates = async (id: number) =>
  await client().get(GET_PROVIDER_RATES(id));

const getProviderDetails = async (id: number, params: ProvidersParamsType) =>
  await client().get(GET_PROVIDER_DETAILS(id, params));

const getProducts = async (id: number, params: ProductsParamsType | null) =>
  await client().get(GET_PROVIDER_PRODUCTS(id, params));

const getGeneralProducts = async (params: ProductsParamsType | null) =>
  await client().get(GET_PRODUCTS(params));

// Product details endpoint is `products/{id}` — the product's own `type` is
// returned in the response, so it must NOT be appended to the path. Appending
// it (e.g. `products/507/undefined` when navigated without a type) gives a 404.
// `type` stays in the signature only for the React Query cache key.
const getProductDetails = async (id: number, _type?: string) =>
  await client().get(`${GET_PRODUCT_DETAILS}${id}`);

const getProductDimensions = async () =>
  await client().get(GET_PRODUCT_DIMENSIONS);

export {
  getGeneralProducts,
  getProductDetails,
  getProductDimensions,
  getProducts,
  getProviderDetails,
  getProviderRates,
  getProviders
};

