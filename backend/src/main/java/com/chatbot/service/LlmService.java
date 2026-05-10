package com.chatbot.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class LlmService {

    @Value("${app.openrouter.api-key}")
    private String apiKey;

    @Value("${app.openrouter.base-url}")
    private String baseUrl;

    @Value("${app.openrouter.model}")
    private String model;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    private static final String SYSTEM_PROMPT =
            "You are a helpful, concise, and knowledgeable AI assistant. " +
            "Answer questions clearly and accurately. " +
            "When writing code, use proper markdown code blocks with the language specified.";

    /**
     * Call DeepSeek R1 via OpenRouter with full conversation history for context.
     *
     * @param conversationHistory list of {role, content} maps in chronological order
     * @param userMessage         the new user message
     * @return the assistant's reply text
     */
    public String chat(List<Map<String, String>> conversationHistory, String userMessage) {
        try {
            ObjectNode body = objectMapper.createObjectNode();
            body.put("model", model);
            body.put("max_tokens", 6000);
            body.put("temperature", 0.1);

            ArrayNode messages = objectMapper.createArrayNode();

            // System prompt
            ObjectNode systemMsg = objectMapper.createObjectNode();
            systemMsg.put("role", "system");
            systemMsg.put("content", SYSTEM_PROMPT);
            messages.add(systemMsg);

            // Previous history (context window)
            for (Map<String, String> msg : conversationHistory) {
                ObjectNode histMsg = objectMapper.createObjectNode();
                histMsg.put("role", msg.get("role"));
                histMsg.put("content", msg.get("content"));
                messages.add(histMsg);
            }

            // New user message
            ObjectNode userMsg = objectMapper.createObjectNode();
            userMsg.put("role", "user");
            userMsg.put("content", userMessage);
            messages.add(userMsg);

            body.set("messages", messages);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("HTTP-Referer", "https://llm-chatbot.app");
            headers.set("X-Title", "LLM ChatBot System");

            HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);
            ResponseEntity<String> response = restTemplate.postForEntity(baseUrl, entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            // Try content first, fall back to reasoning (DeepSeek R1 specifics)
            JsonNode messageNode = root.path("choices").path(0).path("message");
            String content = messageNode.path("content").asText(null);
            if (content == null || content.isBlank()) {
                content = messageNode.path("reasoning").asText("I couldn't generate a response. Please try again.");
            }
            return content.trim();

        } catch (Exception e) {
            log.error("LLM API call failed: {}", e.getMessage());
            return "Sorry, I encountered an error while processing your request. Please try again.";
        }
    }
}
