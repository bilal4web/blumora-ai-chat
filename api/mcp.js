// Vercel serverless entry for the Blumora MCP server at /api/mcp.
// Same catalog, tools, CORS rules and truthful care line as server.mjs;
// only the transport entry point differs (serverless handler instead of
// listen() on port 7107). The page at / calls this same-origin, so no
// ALLOWED_ORIGIN is needed on Vercel.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { PRODUCT_TOOLS, SEARCH_PRODUCTS, searchProducts } from '../catalog.mjs';
import { prepareMcp } from '../cors.mjs';

function blumoraServer() {
  const server = new Server({ name: 'blumora', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: PRODUCT_TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== SEARCH_PRODUCTS) {
      return { isError: true, content: [{ type: 'text', text: `Unknown tool ${params.name}` }] };
    }
    const found = searchProducts(params.arguments ?? {});
    if ('error' in found) {
      return { isError: true, content: [{ type: 'text', text: found.error }] };
    }
    return { content: [{ type: 'text', text: JSON.stringify(found.products) }] };
  });
  return server;
}

export default async function handler(req, res) {
  if (prepareMcp(req, res, process.env.ALLOWED_ORIGIN ?? '')) {
    return;
  }
  const server = blumoraServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  // Vercel parses a JSON body into req.body; hand it to the transport so
  // it does not try to read an already-consumed request stream.
  await transport.handleRequest(req, res, req.body);
}
