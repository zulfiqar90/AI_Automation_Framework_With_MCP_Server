package com.selenium.mcp;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test to navigate to ISTQB website and get page title
 */
public class IstqbTest {

    private static SeleniumMcpClient client;

    @BeforeAll
    static void setUp() {
        client = new SeleniumMcpClient();
    }

    @Test
    void testIstqbPageTitle() throws IOException {
        try {
            // Navigate to the ISTQB website
            System.out.println("Navigating to ISTQB website...");
            String navigateResult = client.navigate("https://istqb.org/certifications/certified-tester-ai-testing-ct-ai/");
            System.out.println("Navigation result: " + navigateResult);
            
            // Wait a moment for page to load
            Thread.sleep(2000);
            
            // Get the page title
            System.out.println("Getting page title...");
            String pageTitle = client.getTitle();
            System.out.println("Page title: " + pageTitle);
            
            // Assert that the title is not null and not empty
            assertNotNull(pageTitle, "Page title should not be null");
            assertFalse(pageTitle.isEmpty(), "Page title should not be empty");
            
            // Assert that the title contains expected keywords
            assertTrue(pageTitle.contains("ISTQB") || pageTitle.contains("AI Testing") || pageTitle.contains("Certified"), 
                "Page title should contain ISTQB, AI Testing, or Certified. Actual title: " + pageTitle);
            
            System.out.println("✓ Test passed - Page title: " + pageTitle);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            fail("Test interrupted: " + e.getMessage());
        } finally {
            // Close the browser
            try {
                client.closeBrowser();
                System.out.println("✓ Browser closed");
            } catch (IOException e) {
                System.err.println("Error closing browser: " + e.getMessage());
            }
        }
    }
}
