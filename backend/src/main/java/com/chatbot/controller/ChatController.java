package com.chatbot.controller;

import com.chatbot.dto.Dtos.*;
import com.chatbot.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    /** Send a message and get an AI reply */
    @PostMapping("/send")
    public ResponseEntity<ChatResponse> send(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChatRequest req) {
        return ResponseEntity.ok(chatService.sendMessage(userDetails.getUsername(), req));
    }

    /** Get full chat history for the authenticated user */
    @GetMapping("/history")
    public ResponseEntity<List<MessageDto>> history(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(chatService.getHistory(userDetails.getUsername()));
    }

    /** Clear all chat history for the authenticated user */
    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        chatService.clearHistory(userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
