const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');

// Load configuration
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));

// Global driver instance
let driver = null;

// Create MCP server
const server = new Server(
  {
    name: config.mcpServer.name,
    version: config.mcpServer.version,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Helper function to initialize driver
async function initDriver() {
  if (driver) return driver;

  const options = new chrome.Options();
  if (config.selenium.headless) {
    options.addArguments('--headless');
  }
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments(`--window-size=${config.selenium.windowSize.width},${config.selenium.windowSize.height}`);
  
  if (config.selenium.userAgent) {
    options.addArguments(`--user-agent=${config.selenium.userAgent}`);
  }
  
  if (config.selenium.disableAutomation) {
    options.excludeSwitches('enable-automation');
    options.addArguments('--disable-blink-features=AutomationControlled');
  }

  driver = await new Builder()
    .forBrowser(config.selenium.browser)
    .setChromeOptions(options)
    .build();

  await driver.manage().setTimeouts({ implicit: config.selenium.timeout });
  return driver;
}

// Helper function to close driver
async function closeDriver() {
  if (driver) {
    await driver.quit();
    driver = null;
  }
}

// Register tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'navigate',
        description: 'Navigate to a URL in the browser',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'The URL to navigate to'
            }
          },
          required: ['url']
        }
      },
      {
        name: 'click',
        description: 'Click on an element by CSS selector',
        inputSchema: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the element to click'
            }
          },
          required: ['selector']
        }
      },
      {
        name: 'type',
        description: 'Type text into an element by CSS selector',
        inputSchema: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the element'
            },
            text: {
              type: 'string',
              description: 'Text to type'
            }
          },
          required: ['selector', 'text']
        }
      },
      {
        name: 'get_text',
        description: 'Get text content of an element by CSS selector',
        inputSchema: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the element'
            }
          },
          required: ['selector']
        }
      },
      {
        name: 'wait_for_element',
        description: 'Wait for an element to be present by CSS selector',
        inputSchema: {
          type: 'object',
          properties: {
            selector: {
              type: 'string',
              description: 'CSS selector of the element to wait for'
            },
            timeout: {
              type: 'number',
              description: 'Timeout in milliseconds (default: 30000)'
            }
          },
          required: ['selector']
        }
      },
      {
        name: 'screenshot',
        description: 'Take a screenshot of the current page',
        inputSchema: {
          type: 'object',
          properties: {
            filename: {
              type: 'string',
              description: 'Filename to save the screenshot (optional)'
            }
          }
        }
      },
      {
        name: 'get_title',
        description: 'Get the title of the current page',
        inputSchema: {
          type: 'object',
          properties: {}
        }
      },
      {
        name: 'get_url',
        description: 'Get the current URL',
        inputSchema: {
          type: 'object',
          properties: {}
        }
      },
      {
        name: 'execute_script',
        description: 'Execute JavaScript in the browser',
        inputSchema: {
          type: 'object',
          properties: {
            script: {
              type: 'string',
              description: 'JavaScript code to execute'
            }
          },
          required: ['script']
        }
      },
      {
        name: 'close_browser',
        description: 'Close the browser session',
        inputSchema: {
          type: 'object',
          properties: {}
        }
      }
    ]
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    await initDriver();

    switch (name) {
      case 'navigate':
        await driver.get(args.url);
        return {
          content: [{ type: 'text', text: `Navigated to ${args.url}` }]
        };

      case 'click':
        const element = await driver.findElement(By.css(args.selector));
        await element.click();
        return {
          content: [{ type: 'text', text: `Clicked element with selector: ${args.selector}` }]
        };

      case 'type':
        const inputElement = await driver.findElement(By.css(args.selector));
        await inputElement.clear();
        await inputElement.sendKeys(args.text);
        return {
          content: [{ type: 'text', text: `Typed "${args.text}" into element with selector: ${args.selector}` }]
        };

      case 'get_text':
        const textElement = await driver.findElement(By.css(args.selector));
        const text = await textElement.getText();
        return {
          content: [{ type: 'text', text: text }]
        };

      case 'wait_for_element':
        const timeout = args.timeout || config.selenium.timeout;
        await driver.wait(until.elementLocated(By.css(args.selector)), timeout);
        return {
          content: [{ type: 'text', text: `Element found with selector: ${args.selector}` }]
        };

      case 'screenshot':
        const screenshot = await driver.takeScreenshot();
        const filename = args.filename || `screenshot_${Date.now()}.png`;
        const filepath = path.join(__dirname, filename);
        fs.writeFileSync(filepath, screenshot, 'base64');
        return {
          content: [{ type: 'text', text: `Screenshot saved to ${filepath}` }]
        };

      case 'get_title':
        const title = await driver.getTitle();
        return {
          content: [{ type: 'text', text: title }]
        };

      case 'get_url':
        const currentUrl = await driver.getCurrentUrl();
        return {
          content: [{ type: 'text', text: currentUrl }]
        };

      case 'execute_script':
        const result = await driver.executeScript(args.script);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }]
        };

      case 'close_browser':
        await closeDriver();
        return {
          content: [{ type: 'text', text: 'Browser closed' }]
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true
    };
  }
});

// Direct tool call handler for HTTP requests
async function handleToolCall(name, args) {
  try {
    await initDriver();

    switch (name) {
      case 'navigate':
        await driver.get(args.url);
        return {
          content: [{ type: 'text', text: `Navigated to ${args.url}` }]
        };

      case 'click':
        const element = await driver.findElement(By.css(args.selector));
        await element.click();
        return {
          content: [{ type: 'text', text: `Clicked element with selector: ${args.selector}` }]
        };

      case 'type':
        const inputElement = await driver.findElement(By.css(args.selector));
        await inputElement.clear();
        await inputElement.sendKeys(args.text);
        return {
          content: [{ type: 'text', text: `Typed "${args.text}" into element with selector: ${args.selector}` }]
        };

      case 'get_text':
        const textElement = await driver.findElement(By.css(args.selector));
        const text = await textElement.getText();
        return {
          content: [{ type: 'text', text: text }]
        };

      case 'wait_for_element':
        const timeout = args.timeout || config.selenium.timeout;
        await driver.wait(until.elementLocated(By.css(args.selector)), timeout);
        return {
          content: [{ type: 'text', text: `Element found with selector: ${args.selector}` }]
        };

      case 'screenshot':
        const screenshot = await driver.takeScreenshot();
        const filename = args.filename || `screenshot_${Date.now()}.png`;
        const filepath = path.join(__dirname, filename);
        fs.writeFileSync(filepath, screenshot, 'base64');
        return {
          content: [{ type: 'text', text: `Screenshot saved to ${filepath}` }]
        };

      case 'get_title':
        const title = await driver.getTitle();
        return {
          content: [{ type: 'text', text: title }]
        };

      case 'get_url':
        const currentUrl = await driver.getCurrentUrl();
        return {
          content: [{ type: 'text', text: currentUrl }]
        };

      case 'execute_script':
        const result = await driver.executeScript(args.script);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }]
        };

      case 'close_browser':
        await closeDriver();
        return {
          content: [{ type: 'text', text: 'Browser closed' }]
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true
    };
  }
}

// Start server
async function main() {
  // Start stdio transport for MCP protocol
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Selenium MCP Server running on stdio');

  // Start HTTP server for Java client
  const app = express();
  app.use(bodyParser.json());

  // HTTP endpoint to call tools
  app.post('/', async (req, res) => {
    try {
      const { method, params, id } = req.body;
      
      if (method === 'tools/call') {
        const toolName = params.name;
        const toolArgs = params.arguments;
        
        // Directly call the tool handler
        const result = await handleToolCall(toolName, toolArgs);
        
        res.json({
          jsonrpc: '2.0',
          id: id,
          result: result
        });
      } else if (method === 'tools/list') {
        const tools = await server.request(
          { method: 'tools/list' },
          ListToolsRequestSchema
        );
        
        res.json({
          jsonrpc: '2.0',
          id: id,
          result: tools
        });
      } else {
        res.status(400).json({ error: 'Unknown method' });
      }
    } catch (error) {
      res.json({
        jsonrpc: '2.0',
        id: id,
        error: { message: error.message }
      });
    }
  });

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  const PORT = config.server.port;
  const HOST = config.server.host;
  
  app.listen(PORT, HOST, () => {
    console.error(`HTTP server listening on http://${HOST}:${PORT}`);
  });
}

// Cleanup on exit
process.on('SIGINT', async () => {
  await closeDriver();
  process.exit(0);
});

main().catch(console.error);
