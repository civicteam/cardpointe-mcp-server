import type { Tool } from "@modelcontextprotocol/sdk/types.js";

export const tools: Tool[] = [
  // Transaction Operations
  {
    name: "authorize",
    description:
      "Authorize a payment transaction. Can optionally capture immediately by setting capture to 'Y'. Returns a retref (retrieval reference number) for subsequent operations like capture, void, or refund.",
    inputSchema: {
      type: "object",
      properties: {
        amount: {
          type: "string",
          description:
            "Transaction amount in cents (e.g., '1000' for $10.00). Use '0' for account verification.",
        },
        account: {
          type: "string",
          description:
            "Card number, token, or profile ID. For profile, use 'profileId/accountId' format.",
        },
        expiry: {
          type: "string",
          description:
            "Card expiration date in MMYY format (e.g., '1225' for December 2025). Not required when using a token or profile.",
        },
        cvv2: {
          type: "string",
          description: "Card verification value (3 or 4 digits)",
        },
        capture: {
          type: "string",
          description:
            "Set to 'Y' to capture immediately, 'N' to authorize only (default: 'Y')",
          enum: ["Y", "N"],
        },
        currency: {
          type: "string",
          description: "Currency code (default: 'USD')",
        },
        orderid: {
          type: "string",
          description: "Merchant-assigned order ID for tracking",
        },
        name: {
          type: "string",
          description: "Cardholder name",
        },
        address: {
          type: "string",
          description: "Billing street address for AVS verification",
        },
        city: {
          type: "string",
          description: "Billing city",
        },
        region: {
          type: "string",
          description: "Billing state/province",
        },
        country: {
          type: "string",
          description: "Billing country code",
        },
        postal: {
          type: "string",
          description: "Billing postal/ZIP code for AVS verification",
        },
        email: {
          type: "string",
          description: "Cardholder email address",
        },
        phone: {
          type: "string",
          description: "Cardholder phone number",
        },
        ecomind: {
          type: "string",
          description:
            "E-commerce indicator: 'E' for e-commerce, 'R' for recurring, 'T' for telephone",
          enum: ["E", "R", "T"],
        },
        profile: {
          type: "string",
          description: "Set to 'Y' to create a profile from this transaction",
          enum: ["Y", "N"],
        },
      },
      required: ["amount", "account"],
    },
  },
  {
    name: "capture",
    description:
      "Capture a previously authorized transaction. The amount can be less than or equal to the original authorization. If amount is omitted, captures the full authorized amount.",
    inputSchema: {
      type: "object",
      properties: {
        retref: {
          type: "string",
          description:
            "Retrieval reference number from the original authorization",
        },
        amount: {
          type: "string",
          description:
            "Amount to capture in cents. If omitted, captures the full authorized amount.",
        },
      },
      required: ["retref"],
    },
  },
  {
    name: "void",
    description:
      "Void a transaction that has not yet settled. Use this to cancel an authorization or unsettled capture. Cannot void settled transactions - use refund instead.",
    inputSchema: {
      type: "object",
      properties: {
        retref: {
          type: "string",
          description: "Retrieval reference number of the transaction to void",
        },
      },
      required: ["retref"],
    },
  },
  {
    name: "void_by_order_id",
    description:
      "Void a transaction using the original order ID. Useful when the retref is not available (e.g., timeout scenarios). Recommended to retry 3 times to ensure the void is processed.",
    inputSchema: {
      type: "object",
      properties: {
        orderid: {
          type: "string",
          description: "The order ID from the original authorization request",
        },
      },
      required: ["orderid"],
    },
  },
  {
    name: "refund",
    description:
      "Refund a settled transaction. The amount can be less than or equal to the original transaction for partial refunds. If amount is omitted, refunds the full amount.",
    inputSchema: {
      type: "object",
      properties: {
        retref: {
          type: "string",
          description: "Retrieval reference number of the transaction to refund",
        },
        amount: {
          type: "string",
          description:
            "Amount to refund in cents. If omitted, refunds the full amount.",
        },
      },
      required: ["retref"],
    },
  },

  // Inquiry Operations
  {
    name: "inquire",
    description:
      "Get the status and details of a transaction by its retrieval reference number. Returns information including voidable and refundable status.",
    inputSchema: {
      type: "object",
      properties: {
        retref: {
          type: "string",
          description:
            "Retrieval reference number of the transaction to inquire",
        },
      },
      required: ["retref"],
    },
  },
  {
    name: "inquire_by_order_id",
    description:
      "Get the status and details of a transaction by the original order ID. Useful when retref is not available (e.g., after a timeout).",
    inputSchema: {
      type: "object",
      properties: {
        orderid: {
          type: "string",
          description: "The order ID from the original authorization request",
        },
      },
      required: ["orderid"],
    },
  },
  {
    name: "inquire_merchant",
    description:
      "Validate and retrieve merchant account configuration including enabled features (CVV, AVS, eCheck), processor information, and settings.",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },

  // Profile Management
  {
    name: "profile_create",
    description:
      "Create a stored payment profile for recurring or future transactions. Tokenizes the card for secure storage. Can add multiple accounts to an existing profile.",
    inputSchema: {
      type: "object",
      properties: {
        account: {
          type: "string",
          description: "Card number or token to store",
        },
        expiry: {
          type: "string",
          description: "Card expiration date in MMYY format",
        },
        name: {
          type: "string",
          description: "Cardholder name",
        },
        address: {
          type: "string",
          description: "Billing street address",
        },
        city: {
          type: "string",
          description: "Billing city",
        },
        region: {
          type: "string",
          description: "Billing state/province",
        },
        country: {
          type: "string",
          description: "Billing country code",
        },
        postal: {
          type: "string",
          description: "Billing postal/ZIP code",
        },
        email: {
          type: "string",
          description: "Cardholder email address",
        },
        phone: {
          type: "string",
          description: "Cardholder phone number",
        },
        defaultacct: {
          type: "string",
          description:
            "Set to 'Y' to make this the default account for the profile",
          enum: ["Y", "N"],
        },
        profileid: {
          type: "string",
          description: "Existing profile ID to add a new account to",
        },
      },
      required: ["account"],
    },
  },
  {
    name: "profile_get",
    description:
      "Retrieve a stored payment profile and its associated accounts. Can retrieve all accounts or a specific account.",
    inputSchema: {
      type: "object",
      properties: {
        profileid: {
          type: "string",
          description: "The profile ID to retrieve",
        },
        accountid: {
          type: "string",
          description: "Optional specific account ID within the profile",
        },
      },
      required: ["profileid"],
    },
  },
  {
    name: "profile_update",
    description:
      "Update an existing stored payment profile. Can update expiry, name, address, and default account status.",
    inputSchema: {
      type: "object",
      properties: {
        profileid: {
          type: "string",
          description: "The profile ID to update",
        },
        accountid: {
          type: "string",
          description: "The account ID within the profile to update",
        },
        expiry: {
          type: "string",
          description: "New expiration date in MMYY format",
        },
        name: {
          type: "string",
          description: "Cardholder name",
        },
        address: {
          type: "string",
          description: "Billing street address",
        },
        city: {
          type: "string",
          description: "Billing city",
        },
        region: {
          type: "string",
          description: "Billing state/province",
        },
        country: {
          type: "string",
          description: "Billing country code",
        },
        postal: {
          type: "string",
          description: "Billing postal/ZIP code",
        },
        defaultacct: {
          type: "string",
          description: "Set to 'Y' to make this the default account",
          enum: ["Y", "N"],
        },
      },
      required: ["profileid", "accountid"],
    },
  },
  {
    name: "profile_delete",
    description:
      "Delete a stored payment profile or a specific account within a profile. If accountid is omitted, deletes the entire profile.",
    inputSchema: {
      type: "object",
      properties: {
        profileid: {
          type: "string",
          description: "The profile ID to delete",
        },
        accountid: {
          type: "string",
          description:
            "Optional account ID to delete only that account. If omitted, deletes the entire profile.",
        },
      },
      required: ["profileid"],
    },
  },

  // Reporting Operations
  {
    name: "funding",
    description:
      "Retrieve funding/deposit information for settled transactions. Shows when funds will be or were deposited to your bank account.",
    inputSchema: {
      type: "object",
      properties: {
        date: {
          type: "string",
          description:
            "Funding date in MMDD format (e.g., '0115' for January 15)",
        },
      },
      required: ["date"],
    },
  },
  {
    name: "settlement_status",
    description:
      "Get the settlement status for a batch of transactions. Shows which transactions have settled or are pending.",
    inputSchema: {
      type: "object",
      properties: {
        date: {
          type: "string",
          description: "Settlement date in MMDD format",
        },
      },
      required: ["date"],
    },
  },

  // Utility Operations
  {
    name: "bin_lookup",
    description:
      "Look up card information by BIN (Bank Identification Number). Returns card type, issuer, country, and card category (corporate, prepaid, etc.).",
    inputSchema: {
      type: "object",
      properties: {
        bin: {
          type: "string",
          description: "First 6-8 digits of the card number (BIN)",
        },
      },
      required: ["bin"],
    },
  },
];
