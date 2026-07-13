import { Client } from './Client';

type ApisConfigType = {
  baseUrl: string | undefined;
};

const ApisConfig: ApisConfigType = {
  baseUrl: __DEV__
    ? process.env.EXPO_PUBLIC_PROD_APIS_BASE_URL
    : process.env.EXPO_PUBLIC_PROD_APIS_BASE_URL,
};

const client = () => new Client(ApisConfig.baseUrl);

export { client };
