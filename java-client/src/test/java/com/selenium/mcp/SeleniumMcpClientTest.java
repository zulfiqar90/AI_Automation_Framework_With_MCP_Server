package com.selenium.mcp;

import org.junit.jupiter.api.*;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;

/**
 * First test case for Selenium MCP Server using Java client
 * This test demonstrates opening a browser and performing basic operations
 */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class SeleniumMcpClientTest {

    private static SeleniumMcpClient client;

    @BeforeAll
    static void setUp() {
        client = new SeleniumMcpClient();
    }

    @Test
    @Order(1)
    @DisplayName("Test 1: Navigate to a website")
    void testNavigateToWebsite() throws IOException, InterruptedException {
        String result = client.navigate("https://www.google.com");
        Thread.sleep(3000);
        assertNotNull(result);
        assertTrue(result.contains("Navigated") || result.contains("www.google.com"));
        
        String strSearchText = "What is AI";
        client.type("textarea[name='q']", strSearchText);
        client.click("input[name='btnK']");
        Thread.sleep(5000);
        System.out.println("✓ Navigation successful: " + result);
    }

    @Test
    @Order(2)
    @DisplayName("Test 2: Get page title")
    void testGetPageTitle() throws IOException {
        String title = client.getTitle();
        assertTrue(title.contains("Google"));
        assertFalse(title.isEmpty());
        System.out.println("✓ Page title: " + title);
    }

    @Test
    @Order(3)
    @DisplayName("Test 3: Get current URL")
    void testGetCurrentUrl() throws IOException {
        String url = client.getUrl();
        assertNotNull(url);
        assertTrue(url.contains("google.com"));
        System.out.println("✓ Current URL: " + url);
    }

    @Test
    @Order(4)
    @DisplayName("Test 4: Wait for an element")
    void testWaitForElement() throws IOException {
        String result = client.waitForElement("input", 10000);
        assertNotNull(result);
        assertTrue(result.contains("Element found") || result.contains("h1"));
        System.out.println("✓ Element found: " + result);
    }

    @Test
    @Order(5)
    @DisplayName("Test 5: Get text from an element")
    void testGetTextFromElement() throws IOException {
        String text = client.getText("input");
        assertNotNull(text);
        assertFalse(text.isEmpty());
        System.out.println("✓ Element text: " + text);
    }

    @Test
    @Order(6)
    @DisplayName("Test 6: Take a screenshot")
    void testTakeScreenshot() throws IOException {
        String result = client.screenshot("test_screenshot.png");
        assertNotNull(result);
        assertTrue(result.contains("screenshot") || result.contains("saved"));
        System.out.println("✓ Screenshot taken: " + result);
    }

    @Test
    @Order(7)
    @DisplayName("Test 7: Execute JavaScript")
    void testExecuteJavaScript() throws IOException {
        String result = client.executeScript("return document.title");
        assertNotNull(result);
        System.out.println("✓ JavaScript executed: " + result);
    }

    @AfterAll
    static void tearDown() throws IOException {
        if (client != null) {
            client.closeBrowser();
            System.out.println("✓ Browser closed");
        }
    }
}
