if (typeof navigator !== 'undefined' && navigator.modelContext) {
  const tool = {
    name: 'get_portfolio_info',
    description:
      "Get general information about Alejandro Cuba Ruiz's biography, specialties, and links",
    inputSchema: { type: 'object', properties: {} },
    execute: async () => ({
      content: [
        {
          type: 'text',
          text: 'Alejandro Cuba Ruiz is a Principal Frontend Engineer and Google Developer Expert in Angular based in Miami Beach, FL. Check out https://alejandrocuba.com/llms.txt for full biography and links.'
        }
      ]
    })
  };

  try {
    if (typeof navigator.modelContext.registerTool === 'function') {
      navigator.modelContext.registerTool(tool);
    } else if (typeof navigator.modelContext.provideContext === 'function') {
      navigator.modelContext.provideContext({ tools: [tool] });
    }
  } catch (e) {
    console.error('WebMCP registration failed:', e);
  }
}
