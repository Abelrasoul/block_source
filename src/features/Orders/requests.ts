import { client } from "@/core/ClientConnection";
import {
  GET_ORDER_DETAILS,
  GET_ORDER_STATUSES,
  GET_ORDERS,
  POST_ACCEPT_OFFER,
  POST_CANCEL_OFFER,
  POST_CANCEL_ORDER,
  POST_ORDER,
  POST_RATE_ORDER,
  POST_RESEND_DELIVERY_OTP,
  POST_SEND_OFFER,
  POST_UPDATE_ORDER_STATUS,
  POST_UPLOAD_RECEIPT,
} from "../APIs";

const getOrders = async (status: string | null, providerPath: string = "") =>
  await client().get(providerPath + GET_ORDERS + status);

const getOrderStatuses = async () => await client().get(GET_ORDER_STATUSES);

const getOrderDetails = async (id: number, providerPath: string = "") =>
  await client().get(providerPath + GET_ORDER_DETAILS + id);

const postAcceptOffer = async (
  orderId: number,
  offerId: number,
  request: any
) =>
  await client().post(POST_ACCEPT_OFFER(orderId, offerId), request, {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "multipart/form-data",
    },
  });

const postCancelOffer = async (request: any, isProvider: boolean = false) => {
  const { orderId, offerId, ...rest } = request;
  const urlPrefix = isProvider ? "provider/" : "";
  const fullUrl = `${urlPrefix}${offerId ? POST_CANCEL_OFFER(orderId, offerId) : POST_CANCEL_ORDER(orderId)}`;
  return await client().post(fullUrl, rest);
};

const postOrder = async (data: any) => await client().post(POST_ORDER, data);

const postRateOrder = async (data: any) =>
  await client().post(POST_RATE_ORDER, data);

const postSendOffer = async (orderId: number, data: any) =>
  await client().post(POST_SEND_OFFER(orderId), data);

const postUpdateOrderStatus = async (
  orderId: number,
  data: any,
  providerPath: string = "",
) => await client().post(providerPath + POST_UPDATE_ORDER_STATUS(orderId), data);

const postResendDeliveryOtp = async (
  orderId: number,
  providerPath: string = "",
) => await client().post(providerPath + POST_RESEND_DELIVERY_OTP(orderId), {});

const postUploadReceipt = async (orderId: number, data: any) =>
  await client().post(POST_UPLOAD_RECEIPT(orderId), data);

export {
  getOrderDetails,
  getOrders,
  getOrderStatuses,
  postAcceptOffer,
  postCancelOffer,
  postOrder,
  postRateOrder,
  postResendDeliveryOtp,
  postSendOffer,
  postUpdateOrderStatus,
  postUploadReceipt
};

