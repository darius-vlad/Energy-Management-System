package com.example.demo.controllers;

import com.example.demo.dtos.ChatMessageRequest;
import com.example.demo.services.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/send")
    public ResponseEntity<String> sendMessage(
            @RequestHeader("X-PERSON-ID") String personId,
            @RequestHeader(value = "X-User-Roles", defaultValue = "") String userRoles,
            @RequestBody ChatMessageRequest request) {

        request.setSenderId(UUID.fromString(personId));

        boolean isAdmin = userRoles.contains("ADMIN");

        chatService.processMessage(request, isAdmin);

        return ResponseEntity.ok("Message Processed");
    }
}
