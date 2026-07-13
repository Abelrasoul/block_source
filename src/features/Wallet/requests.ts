import { client } from "@/core/ClientConnection";
import {
  GET_WALLET,
  GET_WALLET_TRANSACTIONS,
  POST_TOPUP_WALLET,
  POST_WITHDRAW_WALLET
} from "../APIs";

const getWallet = async () => await client().get(GET_WALLET);

const getWalletTransactions = async () => await client().get(GET_WALLET_TRANSACTIONS);

const postWithdrawWallet = async (payload: any) => await client().post(POST_WITHDRAW_WALLET, payload);

const postTopupWallet = async (payload: any) => {
  const isFormData = payload instanceof FormData;
  return await client().post(POST_TOPUP_WALLET, payload, 
    isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}
  );
};

export {
  getWallet,
  getWalletTransactions,
  postTopupWallet,
  postWithdrawWallet
};

