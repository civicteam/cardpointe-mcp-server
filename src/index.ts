#!/usr/bin/env node

/**
 * CardPointe Gateway MCP Server
 *
 * An MCP server for interacting with the CardPointe Gateway payment processing API.
 * Supports authorization, capture, void, refund, profile management, and reporting.
 *
 * Environment Variables:
 * - CARDPOINTE_MERCHANT_ID: Your CardPointe Merchant ID (MID)
 * - CARDPOINTE_USERNAME: API username (8-20 characters)
 * - CARDPOINTE_PASSWORD: Auto-generated API password
 * - CARDPOINTE_SITE: Site identifier (e.g., 'fts' for production)
 * - READONLY: Set to 'true' to restrict to read-only operations (default: true)
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { CardPointeClient } from "./client.js";
import { tools } from "./tools.js";
import { handlers } from "./handlers.js";

// Parse boolean env var (defaults to true for safety)
function parseReadonly(): boolean {
  const value = process.env.READONLY?.toLowerCase();
  // Only false if explicitly set to 'false' or '0'
  if (value === "false" || value === "0") {
    return false;
  }
  // Default to true (read-only mode) for safety
  return true;
}

// Validate required environment variables
function getConfig() {
  const merchantId = process.env.CARDPOINTE_MERCHANT_ID;
  const username = process.env.CARDPOINTE_USERNAME;
  const password = process.env.CARDPOINTE_PASSWORD;
  const site = process.env.CARDPOINTE_SITE;
  const readonly = parseReadonly();

  const missing: string[] = [];
  if (!merchantId) missing.push("CARDPOINTE_MERCHANT_ID");
  if (!username) missing.push("CARDPOINTE_USERNAME");
  if (!password) missing.push("CARDPOINTE_PASSWORD");
  if (!site) missing.push("CARDPOINTE_SITE");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }

  return {
    merchantId: merchantId!,
    username: username!,
    password: password!,
    site: site!,
    readonly,
  };
}

async function main() {
  // Get configuration from environment
  const config = getConfig();

  // Create CardPointe API client
  const client = new CardPointeClient(config);

  // Create MCP server
  const server = new Server(
    {
      name: "cardpointe-mcp-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Handle list tools request
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    const handler = handlers[name];
    if (!handler) {
      return {
        content: [
          {
            type: "text",
            text: `Unknown tool: ${name}`,
          },
        ],
        isError: true,
      };
    }

    return handler(client, args ?? {}, config.readonly);
  });

  // Start the server with stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol)
  console.error("CardPointe MCP Server started");
  console.error(`Merchant ID: ${config.merchantId}`);
  console.error(`Site: ${config.site}`);
  console.error(`Mode: ${config.readonly ? "read-only" : "read-write"}`);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
