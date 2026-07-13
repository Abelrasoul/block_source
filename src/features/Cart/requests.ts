import { client } from "@/core/ClientConnection";
import {
  DELETE_CART,
  DELETE_CART_ITEM,
  GET_CART_DETAILS,
  GET_CART_ITEMS,
  POST_CART,
  PUT_CART_ITEM
} from "../APIs";

const cartItems = async () => await client().get(GET_CART_ITEMS);

const cartDetails = async (id: number) => await client().get(GET_CART_DETAILS+id);

const postCart = async (data: any) => await client().post(POST_CART, data);

const putCartItem = async (data: any, id: number) =>
  await client().put(PUT_CART_ITEM + id, data);

const deleteCartItem = async (id: number) =>
  await client().delete(DELETE_CART_ITEM + id);

const deleteCart = async (id: number) =>
  await client().delete(DELETE_CART + id);

export { cartDetails, cartItems, deleteCart, deleteCartItem, postCart, putCartItem };

