package com.selenium.mcp;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import okhttp3.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * Java client for Selenium MCP Server
 * Communicates with the MCP server to perform browser automation
 */
public class SeleniumMcpClient {
    private static final Logger logger = LoggerFactory.getLogger(SeleniumMcpClient.class);
    private static final String SERVER_URL = "http://localhost:3000";
    private final OkHttpClient httpClient;
    private final Gson gson;

    public SeleniumMcpClient() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(60, TimeUnit.SECONDS)
                .readTimeout(120, TimeUnit.SECONDS)
                .writeTimeout(60, TimeUnit.SECONDS)
                .retryOnConnectionFailure(true)
                .build();
        this.gson = new Gson();
    }

    /**
     * Navigate to a URL
     */
    public String navigate(String url) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("url", url);
        return callTool("navigate", params);
    }

    /**
     * Click on an element
     */
    public String click(String selector) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("selector", selector);
        return callTool("click", params);
    }

    /**
     * Type text into an element
     */
    public String type(String selector, String text) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("selector", selector);
        params.addProperty("text", text);
        return callTool("type", params);
    }

    /**
     * Get text from an element
     */
    public String getText(String selector) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("selector", selector);
        return callTool("get_text", params);
    }

    /**
     * Wait for an element
     */
    public String waitForElement(String selector, Integer timeout) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("selector", selector);
        if (timeout != null) {
            params.addProperty("timeout", timeout);
        }
        return callTool("wait_for_element", params);
    }

    /**
     * Take a screenshot
     */
    public String screenshot(String filename) throws IOException {
        JsonObject params = new JsonObject();
        if (filename != null) {
            params.addProperty("filename", filename);
        }
        return callTool("screenshot", params);
    }

    /**
     * Get page title
     */
    public String getTitle() throws IOException {
        return callTool("get_title", new JsonObject());
    }

    /**
     * Get current URL
     */
    public String getUrl() throws IOException {
        return callTool("get_url", new JsonObject());
    }

    /**
     * Execute JavaScript
     */
    public String executeScript(String script) throws IOException {
        JsonObject params = new JsonObject();
        params.addProperty("script", script);
        return callTool("execute_script", params);
    }

    /**
     * Close browser
     */
    public String closeBrowser() throws IOException {
        return callTool("close_browser", new JsonObject());
    }

    /**
     * Call a tool on the MCP server
     */
    private String callTool(String toolName, JsonObject params) throws IOException {
        JsonObject request = new JsonObject();
        request.addProperty("jsonrpc", "2.0");
        request.addProperty("id", System.currentTimeMillis());
        request.addProperty("method", "tools/call");

        JsonObject toolParams = new JsonObject();
        toolParams.addProperty("name", toolName);
        toolParams.add("arguments", params);

        request.add("params", toolParams);

        String jsonRequest = gson.toJson(request);
        logger.info("Calling tool: {} with params: {}", toolName, params);

        RequestBody body = RequestBody.create(jsonRequest, MediaType.parse("application/json"));
        Request requestObj = new Request.Builder()
                .url(SERVER_URL)
                .post(body)
                .build();

        try (Response response = httpClient.newCall(requestObj).execute()) {
            if (!response.isSuccessful()) {
                throw new IOException("Unexpected code " + response);
            }

            String responseBody = response.body().string();
            JsonObject jsonResponse = JsonParser.parseString(responseBody).getAsJsonObject();
            
            if (jsonResponse.has("error")) {
                throw new IOException("MCP Server error: " + jsonResponse.get("error"));
            }

            if (jsonResponse.has("result") && jsonResponse.getAsJsonObject("result").has("content")) {
                return jsonResponse.getAsJsonObject("result")
                        .getAsJsonArray("content")
                        .get(0).getAsJsonObject()
                        .get("text").getAsString();
            }

            return responseBody;
        }
    }
}
