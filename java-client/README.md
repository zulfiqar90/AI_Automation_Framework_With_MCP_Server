# Selenium MCP Java Client

Java client for communicating with the Selenium MCP Server to perform browser automation.

## Prerequisites

- Java 11 or higher
- Maven 3.6 or higher
- Selenium MCP Server running (Node.js server)

## Setup

### 1. Start the Selenium MCP Server

First, start the Node.js MCP server from the parent directory:

```bash
cd ..
npm start
```

Keep the server running in a separate terminal.

### 2. Build the Java Client

```bash
cd java-client
mvn clean install
```

## Running Tests

### Run all tests:

```bash
mvn test
```

### Run specific test:

```bash
mvn test -Dtest=SeleniumMcpClientTest#testNavigateToWebsite
```

## Test Cases

The `SeleniumMcpClientTest` class includes the following test cases:

1. **testNavigateToWebsite** - Navigate to example.com
2. **testGetPageTitle** - Get and verify page title
3. **testGetCurrentUrl** - Get and verify current URL
4. **testWaitForElement** - Wait for an element to appear
5. **testGetTextFromElement** - Extract text from an element
6. **testTakeScreenshot** - Capture a screenshot
7. **testExecuteJavaScript** - Execute custom JavaScript

## Usage Example

```java
import com.selenium.mcp.SeleniumMcpClient;

public class Example {
    public static void main(String[] args) throws IOException {
        SeleniumMcpClient client = new SeleniumMcpClient();
        
        try {
            // Navigate to a website
            client.navigate("https://example.com");
            
            // Get page title
            String title = client.getTitle();
            System.out.println("Title: " + title);
            
            // Get text from an element
            String text = client.getText("h1");
            System.out.println("Heading: " + text);
            
            // Take a screenshot
            client.screenshot("example.png");
            
        } finally {
            // Close browser
            client.closeBrowser();
        }
    }
}
```

## Available Methods

- `navigate(String url)` - Navigate to a URL
- `click(String selector)` - Click an element by CSS selector
- `type(String selector, String text)` - Type text into an element
- `getText(String selector)` - Get text from an element
- `waitForElement(String selector, Integer timeout)` - Wait for element to appear
- `screenshot(String filename)` - Take a screenshot
- `getTitle()` - Get page title
- `getUrl()` - Get current URL
- `executeScript(String script)` - Execute JavaScript
- `closeBrowser()` - Close the browser session

## Configuration

The client connects to the MCP server at `http://localhost:3000` by default. To change this, modify the `SERVER_URL` constant in `SeleniumMcpClient.java`.

## Troubleshooting

- Ensure the MCP server is running before executing tests
- Check that port 3000 is not already in use
- Verify Java version is 11 or higher
- Make sure Maven dependencies are installed successfully

## Project Structure

```
java-client/
├── pom.xml
├── src/
│   ├── main/
│   │   └── java/
│   │       └── com/
│   │           └── selenium/
│   │               └── mcp/
│   │                   └── SeleniumMcpClient.java
│   └── test/
│       └── java/
│           └── com/
│               └── selenium/
│                   └── mcp/
│                       └── SeleniumMcpClientTest.java
└── README.md
```
