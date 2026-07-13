import type { FromSchema } from 'json-schema-to-ts';
import * as schemas from './schemas';
export type GenerateAccessTokenBodyParam = FromSchema<typeof schemas.GenerateAccessToken.body>;
export type GenerateAccessTokenMetadataParam = FromSchema<typeof schemas.GenerateAccessToken.metadata>;
export type GenerateAccessTokenResponse200 = FromSchema<typeof schemas.GenerateAccessToken.response['200']>;
