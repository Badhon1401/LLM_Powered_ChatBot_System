package com.chatbot.dto;

import com.chatbot.entity.Message;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

public class Dtos {

    // ── Auth ──────────────────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank @Size(min = 3, max = 30)
        private String username;

        @NotBlank @Size(min = 6, max = 100)
        private String password;

        @NotBlank @Size(min = 2, max = 80)
        private String fullName;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank private String username;
        @NotBlank private String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private String username;
        private String fullName;
        private String message;
    }

    // ── Chat ─────────────────────────────────────────────────────────────────

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ChatRequest {
        @NotBlank private String message;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ChatResponse {
        private String reply;
        private LocalDateTime timestamp;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class MessageDto {
        private Long id;
        private String role;
        private String content;
        private LocalDateTime createdAt;

        public static MessageDto from(Message m) {
            return MessageDto.builder()
                    .id(m.getId())
                    .role(m.getRole().name())
                    .content(m.getContent())
                    .createdAt(m.getCreatedAt())
                    .build();
        }
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ErrorResponse {
        private int status;
        private String error;
        private String message;
    }
}
