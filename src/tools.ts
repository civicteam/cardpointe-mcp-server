import type { Tool } from "@modelcontextprotocol/sdk/types.js";

export const tools: Tool[] = [
  {
    name: "authorize_payment",
    description:
      "Authorize a credit card payment. Returns a retref (retrieval reference) for use with manage_transaction. Required: amount (cents, e.g. '1000' = $10), account (card number/token/profileId). Set capture='Y' to charge immediately, 'N' for auth-only. Set profile='Y' to save card for future use.",
    inputSchema: {
      type: "object",
      properties: {
        amount: {
          type: "string",
          description: "Amount in cents (e.g. '1000' for $10.00). Use '0' for card verification only.",
        },
        account: {
          type: "string",
          description: "Card number, token, or 'profileId/accountId' for stored cards.",
        },
        expiry: {
          type: "string",
          description: "Expiration in MMYY format (e.g. '1225'). Not needed for tokens/profiles.",
        },
        cvv2: {
          type: "string",
          description: "CVV (3-4 digits).",
        },
        capture: {
          type: "string",
          description: "'Y' = capture now (default), 'N' = authorize only.",
          enum: ["Y", "N"],
        },
        currency: {
          type: "string",
          description: "Currency code (default: 'USD').",
        },
        orderid: {
          type: "string",
          description: "Your order ID for tracking. Useful for void_by_orderid if timeout occurs.",
        },
        name: {
          type: "string",
          description: "Cardholder name.",
        },
        address: {
          type: "string",
          description: "Street address for AVS.",
        },
        city: {
          type: "string",
          description: "City.",
        },
        region: {
          type: "string",
          description: "State/province.",
        },
        country: {
          type: "string",
          description: "Country code.",
        },
        postal: {
          type: "string",
          description: "ZIP/postal code for AVS.",
        },
        email: {
          type: "string",
          description: "Email address.",
        },
        phone: {
          type: "string",
          description: "Phone number.",
        },
        ecomind: {
          type: "string",
          description: "'E' = e-commerce, 'R' = recurring, 'T' = telephone order.",
          enum: ["E", "R", "T"],
        },
        profile: {
          type: "string",
          description: "'Y' = save card as profile for future payments.",
          enum: ["Y", "N"],
        },
      },
      required: ["amount", "account"],
    },
  },

  {
    name: "manage_transaction",
    description:
      "Perform post-authorization operations. Actions: 'capture' = charge an auth-only transaction (requires retref), 'void' = cancel unsettled transaction (requires retref OR orderid), 'refund' = return funds on settled transaction (requires retref). Amount is optional for partial capture/refund.",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          description: "'capture' | 'void' | 'refund'",
          enum: ["capture", "void", "refund"],
        },
        retref: {
          type: "string",
          description: "Retrieval reference from authorize_payment. Required for capture/refund, optional for void.",
        },
        orderid: {
          type: "string",
          description: "Order ID. For void only when retref unavailable (e.g. timeout).",
        },
        amount: {
          type: "string",
          description: "Amount in cents. Omit for full capture/refund.",
        },
      },
      required: ["action"],
    },
  },

  {
    name: "inquire",
    description:
      "Query information. Actions: 'transaction' = get transaction status (provide retref OR orderid), returns voidable/refundable status; 'merchant' = get merchant account config (no params needed).",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          description: "'transaction' | 'merchant'",
          enum: ["transaction", "merchant"],
        },
        retref: {
          type: "string",
          description: "Retrieval reference. For action='transaction'.",
        },
        orderid: {
          type: "string",
          description: "Order ID. Alternative to retref for action='transaction'.",
        },
      },
      required: ["action"],
    },
  },

  {
    name: "manage_profile",
    description:
      "Manage stored payment profiles for recurring/future payments. Actions: 'create' = store card (requires account), 'get' = retrieve profile (requires profileid), 'update' = modify profile (requires profileid + accountid), 'delete' = remove profile/account (requires profileid).",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          description: "'create' | 'get' | 'update' | 'delete'",
          enum: ["create", "get", "update", "delete"],
        },
        profileid: {
          type: "string",
          description: "Profile ID. Required for get/update/delete. Optional for create (adds to existing profile).",
        },
        accountid: {
          type: "string",
          description: "Account ID within profile. Required for update. Optional for get/delete.",
        },
        account: {
          type: "string",
          description: "Card number or token. Required for create.",
        },
        expiry: {
          type: "string",
          description: "Expiration MMYY format.",
        },
        name: {
          type: "string",
          description: "Cardholder name.",
        },
        address: {
          type: "string",
          description: "Street address.",
        },
        city: {
          type: "string",
          description: "City.",
        },
        region: {
          type: "string",
          description: "State/province.",
        },
        country: {
          type: "string",
          description: "Country code.",
        },
        postal: {
          type: "string",
          description: "ZIP/postal code.",
        },
        email: {
          type: "string",
          description: "Email address.",
        },
        phone: {
          type: "string",
          description: "Phone number.",
        },
        defaultacct: {
          type: "string",
          description: "'Y' = make default account.",
          enum: ["Y", "N"],
        },
      },
      required: ["action"],
    },
  },

  {
    name: "manage_reporting",
    description:
      "Get financial reports. Actions: 'funding' = deposit/funding info for a date, 'settlement' = batch settlement status. Both require date in MMDD format (e.g. '0115' = Jan 15).",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          description: "'funding' | 'settlement'",
          enum: ["funding", "settlement"],
        },
        date: {
          type: "string",
          description: "Date in MMDD format (e.g. '0115' for January 15).",
        },
      },
      required: ["action", "date"],
    },
  },

  {
    name: "bin_lookup",
    description:
      "Look up card info by BIN (first 6-8 digits). Returns card type, issuer, country, and flags (corporate, prepaid, FSA, GSA).",
    inputSchema: {
      type: "object",
      properties: {
        bin: {
          type: "string",
          description: "First 6-8 digits of card number.",
        },
      },
      required: ["bin"],
    },
  },
];
