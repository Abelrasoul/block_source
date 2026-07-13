import { client } from "@/core/ClientConnection";
import {
  GET_SETTINGS
} from "../APIs";

const getAllSettings = async () => await client().get(GET_SETTINGS)

const getInformative = async (type: string) => await client().get(GET_SETTINGS+"/"+type)


export { getAllSettings, getInformative };

