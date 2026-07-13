declare const GenerateAccessToken: {
    readonly body: {
        readonly type: "object";
        readonly properties: {
            readonly realmName: {
                readonly type: "string";
            };
            readonly authCode: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly userName: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly password: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly clientId: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly clientSecret: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly grantType: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly redirectUri: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly refreshToken: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly basicAuthHash: {
                readonly type: "string";
                readonly readOnly: true;
            };
            readonly domainUri: {
                readonly type: "string";
                readonly format: "uri";
                readonly readOnly: true;
            };
        };
        readonly $schema: "http://json-schema.org/draft-04/schema#";
    };
    readonly metadata: {
        readonly allOf: readonly [{
            readonly type: "object";
            readonly properties: {
                readonly Authorization: {
                    readonly type: "string";
                    readonly $schema: "http://json-schema.org/draft-04/schema#";
                };
            };
            readonly required: readonly ["Authorization"];
        }];
    };
    readonly response: {
        readonly "200": {
            readonly type: "object";
            readonly properties: {
                readonly access_token: {
                    readonly type: "string";
                    readonly readOnly: true;
                };
                readonly refresh_token: {
                    readonly type: "string";
                    readonly readOnly: true;
                };
                readonly expires_in: {
                    readonly type: "integer";
                    readonly format: "int64";
                    readonly readOnly: true;
                    readonly minimum: -9223372036854776000;
                    readonly maximum: 9223372036854776000;
                };
                readonly refresh_expires_in: {
                    readonly type: "integer";
                    readonly format: "int64";
                    readonly readOnly: true;
                    readonly minimum: -9223372036854776000;
                    readonly maximum: 9223372036854776000;
                };
                readonly token_type: {
                    readonly type: "string";
                    readonly readOnly: true;
                };
            };
            readonly $schema: "http://json-schema.org/draft-04/schema#";
        };
    };
};
export { GenerateAccessToken };
