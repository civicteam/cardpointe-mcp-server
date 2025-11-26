import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type {
  CardPointeClient,
  AuthRequest,
  CaptureRequest,
  VoidRequest,
  RefundRequest,
  ProfileRequest,
  ProfileUpdateRequest,
} from "./client.js";

type ToolHandler = (
  client: CardPointeClient,
  args: Record<string, unknown>
) => Promise<CallToolResult>;

function successResult(data: unknown): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(error: unknown): CallToolResult {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: "text",
        text: `Error: ${message}`,
      },
    ],
    isError: true,
  };
}

// Transaction Handlers

export const handleAuthorize: ToolHandler = async (client, args) => {
  try {
    const request: AuthRequest = {
      amount: args.amount as string,
      account: args.account as string,
      expiry: args.expiry as string | undefined,
      cvv2: args.cvv2 as string | undefined,
      capture: args.capture as "Y" | "N" | undefined,
      currency: args.currency as string | undefined,
      orderid: args.orderid as string | undefined,
      name: args.name as string | undefined,
      address: args.address as string | undefined,
      city: args.city as string | undefined,
      region: args.region as string | undefined,
      country: args.country as string | undefined,
      postal: args.postal as string | undefined,
      email: args.email as string | undefined,
      phone: args.phone as string | undefined,
      ecomind: args.ecomind as "E" | "R" | "T" | undefined,
      profile: args.profile as "Y" | "N" | undefined,
    };

    const response = await client.authorize(request);

    // Add helpful interpretation
    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Transaction ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleCapture: ToolHandler = async (client, args) => {
  try {
    const request: CaptureRequest = {
      retref: args.retref as string,
      amount: args.amount as string | undefined,
    };

    const response = await client.capture(request);

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Capture ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleVoid: ToolHandler = async (client, args) => {
  try {
    const request: VoidRequest = {
      retref: args.retref as string,
    };

    const response = await client.void(request);

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Void ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleVoidByOrderId: ToolHandler = async (client, args) => {
  try {
    const response = await client.voidByOrderId({
      orderid: args.orderid as string,
    });

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Void by order ID ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleRefund: ToolHandler = async (client, args) => {
  try {
    const request: RefundRequest = {
      retref: args.retref as string,
      amount: args.amount as string | undefined,
    };

    const response = await client.refund(request);

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Refund ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

// Inquiry Handlers

export const handleInquire: ToolHandler = async (client, args) => {
  try {
    const response = await client.inquire(args.retref as string);

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _canVoid: response.voidable === "Y",
      _canRefund: response.refundable === "Y",
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleInquireByOrderId: ToolHandler = async (client, args) => {
  try {
    const response = await client.inquireByOrderId(args.orderid as string);

    const statusText =
      response.respstat === "A"
        ? "Approved"
        : response.respstat === "B"
          ? "Retry"
          : "Declined";

    return successResult({
      ...response,
      _status: statusText,
      _canVoid: response.voidable === "Y",
      _canRefund: response.refundable === "Y",
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleInquireMerchant: ToolHandler = async (client) => {
  try {
    const response = await client.inquireMerchant();
    return successResult(response);
  } catch (error) {
    return errorResult(error);
  }
};

// Profile Handlers

export const handleProfileCreate: ToolHandler = async (client, args) => {
  try {
    const request: ProfileRequest = {
      account: args.account as string,
      expiry: args.expiry as string | undefined,
      name: args.name as string | undefined,
      address: args.address as string | undefined,
      city: args.city as string | undefined,
      region: args.region as string | undefined,
      country: args.country as string | undefined,
      postal: args.postal as string | undefined,
      email: args.email as string | undefined,
      phone: args.phone as string | undefined,
      defaultacct: args.defaultacct as "Y" | "N" | undefined,
      profileid: args.profileid as string | undefined,
    };

    const response = await client.profileCreate(request);

    const statusText =
      response.respstat === "A"
        ? "Success"
        : response.respstat === "B"
          ? "Retry"
          : "Failed";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Profile ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleProfileGet: ToolHandler = async (client, args) => {
  try {
    const response = await client.profileGet(
      args.profileid as string,
      args.accountid as string | undefined
    );
    return successResult(response);
  } catch (error) {
    return errorResult(error);
  }
};

export const handleProfileUpdate: ToolHandler = async (client, args) => {
  try {
    const request: ProfileUpdateRequest = {
      profileid: args.profileid as string,
      accountid: args.accountid as string,
      expiry: args.expiry as string | undefined,
      name: args.name as string | undefined,
      address: args.address as string | undefined,
      city: args.city as string | undefined,
      region: args.region as string | undefined,
      country: args.country as string | undefined,
      postal: args.postal as string | undefined,
      defaultacct: args.defaultacct as "Y" | "N" | undefined,
    };

    const response = await client.profileUpdate(request);

    const statusText =
      response.respstat === "A"
        ? "Success"
        : response.respstat === "B"
          ? "Retry"
          : "Failed";

    return successResult({
      ...response,
      _status: statusText,
      _message: `Profile update ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

export const handleProfileDelete: ToolHandler = async (client, args) => {
  try {
    const response = await client.profileDelete(
      args.profileid as string,
      args.accountid as string | undefined
    );
    return successResult({
      ...response,
      _message: args.accountid
        ? `Account ${args.accountid} deleted from profile`
        : `Profile ${args.profileid} deleted`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

// Reporting Handlers

export const handleFunding: ToolHandler = async (client, args) => {
  try {
    const response = await client.funding(args.date as string);
    return successResult(response);
  } catch (error) {
    return errorResult(error);
  }
};

export const handleSettlementStatus: ToolHandler = async (client, args) => {
  try {
    const response = await client.settlementStatus(args.date as string);
    return successResult(response);
  } catch (error) {
    return errorResult(error);
  }
};

// Utility Handlers

export const handleBinLookup: ToolHandler = async (client, args) => {
  try {
    const response = await client.binLookup(args.bin as string);
    return successResult({
      ...response,
      _cardType: response.product,
      _isCommercial: response.corporate || response.purchase,
      _isPrepaid: response.prepaid,
    });
  } catch (error) {
    return errorResult(error);
  }
};

// Handler registry
export const handlers: Record<string, ToolHandler> = {
  authorize: handleAuthorize,
  capture: handleCapture,
  void: handleVoid,
  void_by_order_id: handleVoidByOrderId,
  refund: handleRefund,
  inquire: handleInquire,
  inquire_by_order_id: handleInquireByOrderId,
  inquire_merchant: handleInquireMerchant,
  profile_create: handleProfileCreate,
  profile_get: handleProfileGet,
  profile_update: handleProfileUpdate,
  profile_delete: handleProfileDelete,
  funding: handleFunding,
  settlement_status: handleSettlementStatus,
  bin_lookup: handleBinLookup,
};
