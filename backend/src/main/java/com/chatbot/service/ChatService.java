package com.chatbot.service;

import com.chatbot.dto.Dtos.*;
import com.chatbot.entity.Message;
import com.chatbot.entity.User;
import com.chatbot.repository.MessageRepository;
import com.chatbot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final LlmService llmService;

    /**
     * Send a message: persists user turn, calls LLM, persists assistant turn.
     */
    @Transactional
    public ChatResponse sendMessage(String username, ChatRequest req) {
        User user = getUser(username);

        // Load full history for context
        List<Message> history = messageRepository.findByUserOrderByCreatedAtAsc(user);
        List<Map<String, String>> historyForLlm = history.stream()
                .map(m -> Map.of("role", m.getRole().name(), "content", m.getContent()))
                .collect(Collectors.toList());

        // Persist user message
        Message userMessage = Message.builder()
                .user(user)
                .role(Message.Role.user)
                .content(req.getMessage())
                .build();
        messageRepository.save(userMessage);

        // Call LLM
        String reply = llmService.chat(historyForLlm, req.getMessage());

        // Persist assistant reply
        Message assistantMessage = Message.builder()
                .user(user)
                .role(Message.Role.assistant)
                .content(reply)
                .build();
        messageRepository.save(assistantMessage);

        return ChatResponse.builder()
                .reply(reply)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /**
     * Return all messages for the authenticated user, oldest first.
     */
    @Transactional(readOnly = true)
    public List<MessageDto> getHistory(String username) {
        User user = getUser(username);
        return messageRepository.findByUserOrderByCreatedAtAsc(user)
                .stream()
                .map(MessageDto::from)
                .collect(Collectors.toList());
    }

    /**
     * Delete all messages for the authenticated user.
     */
    @Transactional
    public void clearHistory(String username) {
        User user = getUser(username);
        messageRepository.deleteByUser(user);
    }

    private User getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }
}
