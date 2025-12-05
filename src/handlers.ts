import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type {
  CardPointeClient,
  AuthRequest,
  ProfileRequest,
  ProfileUpdateRequest,
} from "./client.js";

type ToolHandler = (
  client: CardPointeClient,
  args: Record<string, unknown>,
  readonly: boolean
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

function readonlyError(action: string): CallToolResult {
  return {
    content: [
      {
        type: "text",
        text: `Error: Action '${action}' is not allowed in read-only mode. Set READONLY=false to enable write operations.`,
      },
    ],
    isError: true,
  };
}

function getStatusText(respstat: string): string {
  switch (respstat) {
    case "A":
      return "Approved";
    case "B":
      return "Retry";
    case "C":
      return "Declined";
    default:
      return respstat;
  }
}

// Authorize Payment Handler (write-only)
export const handleAuthorizePayment: ToolHandler = async (client, args, readonly) => {
  if (readonly) {
    return readonlyError("authorize_payment");
  }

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
    const statusText = getStatusText(response.respstat);

    return successResult({
      ...response,
      _status: statusText,
      _message: `Transaction ${statusText.toLowerCase()}: ${response.resptext}`,
    });
  } catch (error) {
    return errorResult(error);
  }
};

// Manage Transaction Handler (capture, void, refund - all write operations)
export const handleManageTransaction: ToolHandler = async (client, args, readonly) => {
  if (readonly) {
    return readonlyError("manage_transaction");
  }

  try {
    const action = args.action as string;

    switch (action) {
      case "capture": {
        if (!args.retref) {
          return errorResult("retref is required for capture action");
        }
        const response = await client.capture({
          retref: args.retref as string,
          amount: args.amount as string | undefined,
        });
        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _message: `Capture ${statusText.toLowerCase()}: ${response.resptext}`,
        });
      }

      case "void": {
        if (!args.retref && !args.orderid) {
          return errorResult("Either retref or orderid is required for void action");
        }

        let response;
        if (args.retref) {
          response = await client.void({ retref: args.retref as string });
        } else {
          response = await client.voidByOrderId({ orderid: args.orderid as string });
        }
        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _message: `Void ${statusText.toLowerCase()}: ${response.resptext}`,
        });
      }

      case "refund": {
        if (!args.retref) {
          return errorResult("retref is required for refund action");
        }
        const response = await client.refund({
          retref: args.retref as string,
          amount: args.amount as string | undefined,
        });
        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _message: `Refund ${statusText.toLowerCase()}: ${response.resptext}`,
        });
      }

      default:
        return errorResult(`Unknown action: ${action}. Valid actions are: capture, void, refund`);
    }
  } catch (error) {
    return errorResult(error);
  }
};

// Inquire Handler (all read operations)
export const handleInquire: ToolHandler = async (client, args, _readonly) => {
  try {
    const action = args.action as string;

    switch (action) {
      case "transaction": {
        if (!args.retref && !args.orderid) {
          return errorResult("Either retref or orderid is required for transaction inquiry");
        }

        let response;
        if (args.retref) {
          response = await client.inquire(args.retref as string);
        } else {
          response = await client.inquireByOrderId(args.orderid as string);
        }

        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _canVoid: response.voidable === "Y",
          _canRefund: response.refundable === "Y",
        });
      }

      case "merchant": {
        const response = await client.inquireMerchant();
        return successResult(response);
      }

      default:
        return errorResult(`Unknown action: ${action}. Valid actions are: transaction, merchant`);
    }
  } catch (error) {
    return errorResult(error);
  }
};

// Manage Profile Handler (mixed: get=read, create/update/delete=write)
export const handleManageProfile: ToolHandler = async (client, args, readonly) => {
  try {
    const action = args.action as string;

    // Write actions blocked in readonly mode
    const writeActions = ["create", "update", "delete"];
    if (readonly && writeActions.includes(action)) {
      return readonlyError(`manage_profile:${action}`);
    }

    switch (action) {
      case "create": {
        if (!args.account) {
          return errorResult("account is required for create action");
        }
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
        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _message: `Profile create ${statusText.toLowerCase()}: ${response.resptext}`,
        });
      }

      case "get": {
        if (!args.profileid) {
          return errorResult("profileid is required for get action");
        }
        const response = await client.profileGet(
          args.profileid as string,
          args.accountid as string | undefined
        );
        return successResult(response);
      }

      case "update": {
        if (!args.profileid || !args.accountid) {
          return errorResult("profileid and accountid are required for update action");
        }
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
        const statusText = getStatusText(response.respstat);
        return successResult({
          ...response,
          _status: statusText,
          _message: `Profile update ${statusText.toLowerCase()}: ${response.resptext}`,
        });
      }

      case "delete": {
        if (!args.profileid) {
          return errorResult("profileid is required for delete action");
        }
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
      }

      default:
        return errorResult(`Unknown action: ${action}. Valid actions are: create, get, update, delete`);
    }
  } catch (error) {
    return errorResult(error);
  }
};

// Manage Reporting Handler (all read operations)
export const handleManageReporting: ToolHandler = async (client, args, _readonly) => {
  try {
    const action = args.action as string;
    const date = args.date as string;

    if (!date) {
      return errorResult("date is required");
    }

    switch (action) {
      case "funding": {
        const response = await client.funding(date);
        return successResult(response);
      }

      case "settlement": {
        const response = await client.settlementStatus(date);
        return successResult(response);
      }

      default:
        return errorResult(`Unknown action: ${action}. Valid actions are: funding, settlement`);
    }
  } catch (error) {
    return errorResult(error);
  }
};

// BIN Lookup Handler (read operation)
export const handleBinLookup: ToolHandler = async (client, args, _readonly) => {
  try {
    if (!args.bin) {
      return errorResult("bin is required");
    }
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
  authorize_payment: handleAuthorizePayment,
  manage_transaction: handleManageTransaction,
  inquire: handleInquire,
  manage_profile: handleManageProfile,
  manage_reporting: handleManageReporting,
  bin_lookup: handleBinLookup,
};
