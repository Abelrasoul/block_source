import { ProductsParamsType, ProvidersParamsType } from "./Providers/Types";

const GOOGLE_PLACES_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY;

const pathBuilder = (params: any) => {
  const query = Object.entries(params)
    .filter( 
      ([_, value]) => value !== undefined && value !== null && value !== "",
    )
    .map(
      ([key, value]: [key: string, value: any]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join("&");

  return query;
};

// AUTH
export const POST_SEND_OTP = "auth/send-otp";
export const POST_VERIFY_OTP = "auth/verify-otp";
export const POST_LOGOUT = "auth/logout";

// Provider registration
export const POST_PROVIDER_REGISTER = "provider/auth/register";
export const POST_PROVIDER_VERIFY_REGISTRATION_OTP =
  "provider/auth/verify-registration-otp";
export const POST_PROVIDER_RESEND_REGISTRATION_OTP =
  "provider/auth/resend-registration-otp";

// Settings
export const GET_SETTINGS = "settings";

// General
export const GET_BANNERS = "banners";

// Providers
export const GET_PROVIDER_RATES = (id: number) => `providers/${id}/ratings`;
export const GET_PROVIDERS = (params: ProvidersParamsType | null) => {
  let path = "providers";
  if (!params) return path;
  const query = pathBuilder(params);
  if (query) path += `?${query}`;

  return path;
};

export const GET_PROVIDER_DETAILS = (
  id: number,
  params: ProvidersParamsType | null,
) => {
  let path = `providers/${id}`;

  if (!params) return path;
  const query = pathBuilder(params);
  if (query) path += `?${query}`;

  return path;
};

// Products
export const GET_PROVIDER_PRODUCTS = (
  id: number,
  params: ProductsParamsType | null,
) => {
  let path = `providers/${id}/products`;

  if (!params) return path;
  const query = pathBuilder(params);
  if (query) path += `?${query}`;

  return path;
};

export const GET_PRODUCTS = (params: ProductsParamsType | null) => {
  let finalParams = {
    per_page: 200, // 🔥 FORCE ALL PRODUCTS
    ...params,
  };

  const query = pathBuilder(finalParams);

  return query ? `products?${query}` : `products`;
};

// Product Details
export const GET_PRODUCT_DETAILS = "products/";
export const GET_PRODUCT_DIMENSIONS = "dimensions";

export const GET_CITIES = "cities";

// Addresses
export const GET_ADDRESSES = "user/addresses";
export const POST_ADDRESS = "user/addresses";
export const PUT_ADDRESS = (id: number) => `user/addresses/${id}`;

// Places
export const GET_GOOGLE_PLACES = (searchQuery: string, language: string) => {
  const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
    searchQuery,
  )}&key=${GOOGLE_PLACES_KEY}&language=${language}`;

  // TODO: &components=country:sa

  return url;
};

export const GET_CITY_PLACE = (placeId: string | null, language: string) =>
  `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_PLACES_KEY}&language=${language}`;

export const GET_PLACE_COORDS = (placeId: string | undefined) =>
  `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_PLACES_KEY}&fields=geometry`;

export const GET_ADDRESS_VIA_COORDS = (
  lat: number | null,
  lng: number | null,
  language: string,
) => {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_PLACES_KEY}&language=${language}`;
  return url;
};

export const POST_MESSAGE = "contact";

// Profile
export const POST_PROFILE = "profile";
export const POST_CHANGE_PHONE = "profile/phone/change";
export const POST_CONFIRM_PHONE = "profile/phone/confirm";
export const POST_RESEND_OTP = "profile/phone/resend";

// Profile — email change (2-step OTP flow)
export const POST_CHANGE_EMAIL = "profile/email/change";
export const POST_CONFIRM_EMAIL_CHANGE = "profile/email/confirm";
export const POST_RESEND_EMAIL_OTP = "profile/email/resend";

// Notifications
export const GET_NOTIFICATIONS = "notifications";
export const DELETE_NOTIFICATION = "notifications/";
export const GET_UNREAD_NOTIFICATIONS_COUNTER = "notifications/unread-count";
export const DELETE_ALL_NOTIFICATRIONS = "notifications/all/clear";
export const POST_READ_ALL_NOTIFICATRIONS = "notifications/mark-all-read";
export const POST_TOGGLE_NOTIFICATIONS = "notifications/toggle";

// Cart
export const POST_CART = "cart/items";
export const GET_CART_ITEMS = "cart";
export const PUT_CART_ITEM = "cart/items/";
export const DELETE_CART_ITEM = "cart/items/";
export const DELETE_CART = "cart/clear?provider_id=";
export const GET_CART_DETAILS = "cart/";

// Orders
export const GET_ORDERS = "orders?status_group=";
export const GET_ORDER_STATUSES = "orders/statuses";
export const POST_ORDER = "orders";
export const GET_ORDER_DETAILS = "orders/";
export const POST_RATE_ORDER = `ratings`;
export const POST_ACCEPT_OFFER = (orderId: number, offerId: number) =>
  `orders/${orderId}/offers/${offerId}/accept`;
export const POST_CANCEL_OFFER = (orderId: number, offerId: number) =>
  `orders/${orderId}/offers/${offerId}/cancel`;
export const POST_CANCEL_ORDER = (orderId: number) =>
  `orders/${orderId}/cancel`;
export const POST_SEND_OFFER = (orderId: number) =>
  `provider/orders/offers/${orderId}`;
export const POST_UPDATE_ORDER_STATUS = (orderId: number) =>
  `orders/${orderId}/change-status`;
export const POST_RESEND_DELIVERY_OTP = (orderId: number) =>
  `orders/${orderId}/resend-delivery-otp`;
export const POST_UPLOAD_RECEIPT = (orderId: number) =>
  `orders/${orderId}/upload-receipt`;

// Chat
export const GET_MESSAGES = (roomId: number) => `chat/${roomId}/messages`;
export const POST_CHAT_MESSAGE = (roomId: number) => `chat/${roomId}/messages`;
export const POST_CHAT_IMAGE_MESSAGE = (roomId: number) =>
  `chat/${roomId}/send-image`;
export const POST_CHAT_LOCATION = (roomId: number) =>
  `chat/${roomId}/send-location`;
export const POST_CHAT_FILE_MESSAGE = (roomId: number) =>
  `chat/${roomId}/send-file`;
// Wallet
export const GET_WALLET = "wallet";
export const GET_WALLET_TRANSACTIONS = "wallet/transactions";
export const POST_WITHDRAW_WALLET = "wallet/withdraw";
export const POST_TOPUP_WALLET = "wallet/topup";

// Bank Accounts
export const GET_BANK_ACCOUNTS = "wallet/payout-accounts";
export const POST_BANK_ACCOUNT = "wallet/payout-accounts";
export const GET_BANK_ACCOUNT = (id: number) => `wallet/payout-accounts/${id}`;
export const PUT_BANK_ACCOUNT = (id: number) => `wallet/payout-accounts/${id}`;
export const DELETE_BANK_ACCOUNT = (id: number) =>
  `wallet/payout-accounts/${id}`;
