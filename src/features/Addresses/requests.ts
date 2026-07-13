import { client } from "@/core/ClientConnection";
import {
  GET_ADDRESSES,
  POST_ADDRESS,
  PUT_ADDRESS
} from "../APIs";

const getAddresses = async () => await client().get(GET_ADDRESSES)

const postAddress = async (data: any) => await client().post(POST_ADDRESS, data)

const putAddress = async (id: number, data: any) => await client().put(PUT_ADDRESS(id), data)

const deleteAddress = async (id: number) => await client().delete(`${GET_ADDRESSES}/${id}`)

const showAddress = async (id: number | null) => {
  if(!id) return null;

  return await client().get(`${GET_ADDRESSES}/${id}`)
}

export {
  deleteAddress,
  getAddresses,
  postAddress,
  putAddress,
  showAddress
};

