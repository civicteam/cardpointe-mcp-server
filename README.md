# CardPointe MCP Server

An MCP (Model Context Protocol) server for interacting with the CardPointe Gateway payment processing API.

## Features

- **Transaction Operations**: Authorize, capture, void, and refund payments
- **Inquiry**: Look up transaction status and merchant configuration
- **Profile Management**: Create, retrieve, update, and delete stored payment profiles
- **Reporting**: Funding and settlement status reports
- **BIN Lookup**: Card type and issuer information

## Installation

```bash
npm install
npm run build
```

## Authentication

The CardPointe Gateway API uses **HTTP Basic Authentication**. The server constructs an authorization header from your credentials:

```
Authorization: Basic base64(username:password)
```

All requests are made to:
```
https://<site>.cardconnect.com/cardconnect/rest/<endpoint>
```

### Getting Credentials

**For Testing (UAT):**
- Contact `integrationdelivery@fiserv.com`
- Request: UAT Merchant ID, UAT API Credentials, and UAT API URL

**For Production:**
- Log into the [CardPointe Portal](https://www.cardpointe.com/)
- Go to Administration → API Credentials
- Use the [Gateway API Credential Generator](https://support.cardpointe.com/cardpointe/gateway-api-credential-generator/)
- You can create up to 5 credential sets per merchant location

## Configuration

Set the following environment variables:

| Variable | Description |
|----------|-------------|
| `CARDPOINTE_MERCHANT_ID` | Your CardPointe Merchant ID (MID) |
| `CARDPOINTE_USERNAME` | API username (8-20 characters) - you create this |
| `CARDPOINTE_PASSWORD` | 20-character auto-generated password from CardPointe portal |
| `CARDPOINTE_SITE` | Site identifier (e.g., `fts` for production, `fts-uat` for testing) |

## Usage

### Running the Server

```bash
# Set environment variables
export CARDPOINTE_MERCHANT_ID="your-merchant-id"
export CARDPOINTE_USERNAME="your-username"
export CARDPOINTE_PASSWORD="your-password"
export CARDPOINTE_SITE="fts-uat"

# Run the server
npm start
```

### Claude Desktop Configuration

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "cardpointe": {
      "command": "node",
      "args": ["/path/to/cardpointe-mcp-server/dist/index.js"],
      "env": {
        "CARDPOINTE_MERCHANT_ID": "your-merchant-id",
        "CARDPOINTE_USERNAME": "your-username",
        "CARDPOINTE_PASSWORD": "your-password",
        "CARDPOINTE_SITE": "fts-uat"
      }
    }
  }
}
```

## Available Tools

### Transaction Operations

| Tool | Description |
|------|-------------|
| `authorize` | Authorize a payment (optionally capture immediately) |
| `capture` | Capture a previously authorized transaction |
| `void` | Void an unsettled transaction |
| `void_by_order_id` | Void using the original order ID |
| `refund` | Refund a settled transaction |

### Inquiry Operations

| Tool | Description |
|------|-------------|
| `inquire` | Get transaction status by retref |
| `inquire_by_order_id` | Get transaction status by order ID |
| `inquire_merchant` | Get merchant account configuration |

### Profile Management

| Tool | Description |
|------|-------------|
| `profile_create` | Create a stored payment profile |
| `profile_get` | Retrieve a stored profile |
| `profile_update` | Update a stored profile |
| `profile_delete` | Delete a stored profile |

### Reporting

| Tool | Description |
|------|-------------|
| `funding` | Get funding/deposit information |
| `settlement_status` | Get batch settlement status |

### Utilities

| Tool | Description |
|------|-------------|
| `bin_lookup` | Look up card info by BIN |

## Example Usage

### Authorize a Payment

```
Use the authorize tool with:
- amount: "1000" (for $10.00)
- account: "4111111111111111"
- expiry: "1225"
- capture: "Y"
```

### Check Transaction Status

```
Use the inquire tool with:
- retref: "123456789012"
```

### Create a Payment Profile

```
Use the profile_create tool with:
- account: "4111111111111111"
- expiry: "1225"
- name: "John Doe"
```

## Testing

Use the UAT environment for testing:
- Set `CARDPOINTE_SITE` to `fts-uat`
- Use test card numbers like `4111111111111111`
- Contact CardPointe for UAT credentials

## API Documentation

- [CardPointe Gateway API](https://developer.cardpointe.com/cardconnect-api)
- [Gateway API Credentials](https://support.cardpointe.com/cardpointe/gateway-api-credential-generator/)

## License

MIT
