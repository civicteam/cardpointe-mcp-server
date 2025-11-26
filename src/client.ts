/**
 * CardPointe Gateway API Client
 *
 * Implements HTTP Basic Auth and REST API calls to the CardPointe Gateway.
 * Documentation: https://developer.cardpointe.com/cardconnect-api
 */

export interface CardPointeConfig {
  merchantId: string;
  username: string;
  password: string;
  site: string;
}

export interface AuthRequest {
  amount: string;
  account: string;
  expiry?: string;
  cvv2?: string;
  capture?: "Y" | "N";
  currency?: string;
  orderid?: string;
  name?: string;
  address?: string;
  city?: string;
  region?: string;
  country?: string;
  postal?: string;
  email?: string;
  phone?: string;
  ecomind?: "E" | "R" | "T";
  profile?: "Y" | "N";
  accttype?: "PDEBIT" | "ECHEK";
}

export interface AuthResponse {
  respstat: "A" | "B" | "C"; // A=Approved, B=Retry, C=Declined
  retref: string;
  account: string;
  token: string;
  amount: string;
  respcode: string;
  resptext: string;
  respproc: string;
  avsresp?: string;
  cvvresp?: string;
  authcode?: string;
  merchid: string;
  profileid?: string;
  acctid?: string;
  commcard?: string;
  emv?: string;
  emvTagData?: string;
  receipt?: Record<string, unknown>;
}

export interface CaptureRequest {
  retref: string;
  amount?: string;
}

export interface CaptureResponse {
  merchid: string;
  retref: string;
  amount: string;
  respstat: "A" | "B" | "C";
  respcode: string;
  resptext: string;
  setlstat: string;
}

export interface VoidRequest {
  retref: string;
}

export interface VoidByOrderIdRequest {
  orderid: string;
}

export interface VoidResponse {
  merchid: string;
  retref: string;
  amount: string;
  respstat: "A" | "B" | "C";
  respcode: string;
  resptext: string;
  authcode?: string;
}

export interface RefundRequest {
  retref: string;
  amount?: string;
}

export interface RefundResponse {
  merchid: string;
  retref: string;
  amount: string;
  respstat: "A" | "B" | "C";
  respcode: string;
  resptext: string;
}

export interface InquireResponse {
  merchid: string;
  retref: string;
  respstat: "A" | "B" | "C";
  respcode: string;
  resptext: string;
  amount: string;
  token?: string;
  account?: string;
  expiry?: string;
  authcode?: string;
  setlstat?: string;
  voidable?: "Y" | "N";
  refundable?: "Y" | "N";
  capturedate?: string;
  batchid?: string;
}

export interface MerchantInfo {
  site: string;
  merchid: string;
  enabled: {
    cvv: boolean;
    avs: boolean;
    echeck: boolean;
    accountUpdater: boolean;
  };
  processor: string;
  feeType?: string;
}

export interface ProfileRequest {
  account: string;
  expiry?: string;
  name?: string;
  address?: string;
  city?: string;
  region?: string;
  country?: string;
  postal?: string;
  email?: string;
  phone?: string;
  defaultacct?: "Y" | "N";
  profileid?: string;
}

export interface ProfileResponse {
  profileid: string;
  acctid: string;
  respstat: "A" | "B" | "C";
  respcode: string;
  resptext: string;
  token?: string;
  accttype?: string;
  expiry?: string;
  name?: string;
  address?: string;
  city?: string;
  region?: string;
  country?: string;
  postal?: string;
  defaultacct?: "Y" | "N";
}

export interface ProfileUpdateRequest {
  profileid: string;
  accountid: string;
  expiry?: string;
  name?: string;
  address?: string;
  city?: string;
  region?: string;
  country?: string;
  postal?: string;
  defaultacct?: "Y" | "N";
}

export interface FundingResponse {
  fundingdate: string;
  fundingmasterid: string;
  merchid: string;
  netsales: string;
  adjustments: string;
  fundingamount: string;
  thirdparty: string;
  currency: string;
  txns?: FundingTransaction[];
}

export interface FundingTransaction {
  retref: string;
  amount: string;
  type: string;
  interchangeunitfee?: string;
  interchangepercentfee?: string;
}

export interface SettlementResponse {
  merchid: string;
  batchid: string;
  hostbatch?: string;
  hoststat?: string;
  txns?: SettlementTransaction[];
}

export interface SettlementTransaction {
  retref: string;
  setlstat: string;
  amount: string;
}

export interface BinResponse {
  country: string;
  product: string;
  bin: string;
  cardusestring: string;
  gsa: boolean;
  corporate: boolean;
  fsa: boolean;
  subtype: string;
  purchase: boolean;
  prepaid: boolean;
  issuer: string;
  binlo: string;
  binhi: string;
}

export class CardPointeClient {
  private readonly baseUrl: string;
  private readonly authHeader: string;
  private readonly merchantId: string;

  constructor(config: CardPointeConfig) {
    this.merchantId = config.merchantId;
    this.baseUrl = `https://${config.site}.cardconnect.com/cardconnect/rest`;

    // Create Basic Auth header
    const credentials = Buffer.from(
      `${config.username}:${config.password}`
    ).toString("base64");
    this.authHeader = `Basic ${credentials}`;
  }

  private async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    endpoint: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const url = `${this.baseUrl}/${endpoint}`;

    const headers: Record<string, string> = {
      Authorization: this.authHeader,
      "Content-Type": "application/json",
    };

    const options: RequestInit = {
      method,
      headers,
    };

    if (body && method !== "GET") {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `CardPointe API error: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    return response.json() as Promise<T>;
  }

  // Transaction Operations

  async authorize(request: AuthRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>("POST", "auth", {
      merchid: this.merchantId,
      ...request,
    });
  }

  async capture(request: CaptureRequest): Promise<CaptureResponse> {
    return this.request<CaptureResponse>("POST", "capture", {
      merchid: this.merchantId,
      ...request,
    });
  }

  async void(request: VoidRequest): Promise<VoidResponse> {
    return this.request<VoidResponse>("POST", "void", {
      merchid: this.merchantId,
      ...request,
    });
  }

  async voidByOrderId(request: VoidByOrderIdRequest): Promise<VoidResponse> {
    return this.request<VoidResponse>("POST", "voidByOrderId", {
      merchid: this.merchantId,
      ...request,
    });
  }

  async refund(request: RefundRequest): Promise<RefundResponse> {
    return this.request<RefundResponse>("POST", "refund", {
      merchid: this.merchantId,
      ...request,
    });
  }

  // Inquiry Operations

  async inquire(retref: string): Promise<InquireResponse> {
    return this.request<InquireResponse>(
      "GET",
      `inquire/${retref}/${this.merchantId}`
    );
  }

  async inquireByOrderId(orderid: string): Promise<InquireResponse> {
    return this.request<InquireResponse>(
      "GET",
      `inquireByOrderid/${orderid}/${this.merchantId}`
    );
  }

  async inquireMerchant(): Promise<MerchantInfo> {
    return this.request<MerchantInfo>(
      "GET",
      `inquireMerchant/${this.merchantId}`
    );
  }

  // Profile Operations

  async profileCreate(request: ProfileRequest): Promise<ProfileResponse> {
    return this.request<ProfileResponse>("POST", "profile", {
      merchid: this.merchantId,
      ...request,
    });
  }

  async profileGet(
    profileid: string,
    accountid?: string
  ): Promise<ProfileResponse[]> {
    const acctPath = accountid ?? "";
    return this.request<ProfileResponse[]>(
      "GET",
      `profile/${profileid}/${acctPath}/${this.merchantId}`
    );
  }

  async profileUpdate(request: ProfileUpdateRequest): Promise<ProfileResponse> {
    return this.request<ProfileResponse>("PUT", "profile", {
      merchid: this.merchantId,
      profile: request.profileid,
      account: request.accountid,
      ...request,
    });
  }

  async profileDelete(
    profileid: string,
    accountid?: string
  ): Promise<{ respstat: string; respcode: string; resptext: string }> {
    const acctPath = accountid ?? "";
    return this.request<{
      respstat: string;
      respcode: string;
      resptext: string;
    }>("DELETE", `profile/${profileid}/${acctPath}/${this.merchantId}`);
  }

  // Reporting Operations

  async funding(date: string): Promise<FundingResponse> {
    return this.request<FundingResponse>(
      "GET",
      `funding?merchid=${this.merchantId}&date=${date}`
    );
  }

  async settlementStatus(date: string): Promise<SettlementResponse> {
    return this.request<SettlementResponse>(
      "GET",
      `settlestat?merchid=${this.merchantId}&date=${date}`
    );
  }

  // Utility Operations

  async binLookup(bin: string): Promise<BinResponse> {
    return this.request<BinResponse>("GET", `bin/${this.merchantId}/${bin}`);
  }
}
