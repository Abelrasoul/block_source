import { client } from "@/core/ClientConnection";
import { DELETE_BANK_ACCOUNT, GET_BANK_ACCOUNT, GET_BANK_ACCOUNTS, POST_BANK_ACCOUNT, PUT_BANK_ACCOUNT } from "../APIs";

const getBankAccounts = async () => await client().get(GET_BANK_ACCOUNTS);
const postBankAccount = async (data: any) => await client().post(POST_BANK_ACCOUNT, data);
const putBankAccount = async (id: number, data: any) => await client().put(PUT_BANK_ACCOUNT(id), data);
const deleteBankAccount = async (id: number) => await client().delete(DELETE_BANK_ACCOUNT(id));
const getBankAccount = async (id: number) => await client().get(GET_BANK_ACCOUNT(id));

export { deleteBankAccount, getBankAccount, getBankAccounts, postBankAccount, putBankAccount };
