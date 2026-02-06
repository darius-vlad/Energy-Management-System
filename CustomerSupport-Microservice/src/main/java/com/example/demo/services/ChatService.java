package com.example.demo.services;

import com.example.demo.config.RabbitMqConfig;
import com.example.demo.dtos.ChatMessageRequest;
import com.example.demo.dtos.ChatMessageResponse;
import com.example.demo.dtos.NotificationDTO;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.retry.support.RetryTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class ChatService {

    private final RabbitTemplate rabbitTemplate;
    private final RetryTemplate retryTemplate;
    private final OllamaService ollamaService;


    private final UUID ADMIN_INBOX_ID = UUID.fromString("00000000-0000-0000-0000-000000000000");

    public ChatService(RabbitTemplate rabbitTemplate, RetryTemplate retryTemplate, OllamaService ollamaService) {
        this.rabbitTemplate = rabbitTemplate;
        this.retryTemplate = retryTemplate;
        this.ollamaService = ollamaService;
    }

    public void processMessage(ChatMessageRequest request, boolean isSenderAdmin) {

        if (isSenderAdmin) {


            sendToWebSocket(request.getSenderId(), request.getRecipientId(), request.getRecipientId(), request.getContent());


            sendToWebSocket(request.getSenderId(), request.getRecipientId(), ADMIN_INBOX_ID, request.getContent());

            return;
        }

        if (ADMIN_INBOX_ID.equals(request.getRecipientId())) {

            sendToWebSocket(request.getSenderId(), ADMIN_INBOX_ID, ADMIN_INBOX_ID, request.getContent());
        } else {

            String botResponse = generateAutomatedResponse(request.getContent());


            sendToWebSocket(ADMIN_INBOX_ID, request.getSenderId(), request.getSenderId(), botResponse);
        }
    }

    private String generateAutomatedResponse(String message) {
        String msgLower = message.toLowerCase();


        // 1. Greeting
        if (msgLower.contains("hello")) {
            return "Hello! I am your Energy Assistant. How can I help you today?";
        }

        // 2. Pricing
        if (msgLower.contains("price")) {
            return "Our standard energy plan is currently priced at $0.15 per kWh.";
        }

        // 3. Issues
        if (msgLower.contains("problem")) {
            return "I'm sorry you're facing issues. You can click 'Speak to Agent' for human support.";
        }

        // 4. Billing
        if (msgLower.contains("bill")) {
            return "You can view and pay your latest bill in the 'My Account' section.";
        }

        // 5. Device Setup
        if (msgLower.contains("setup")) {
            return "To add a device, go to Settings > Devices and click 'Add New'.";
        }

        // 6. Consumption
        if (msgLower.contains("usage")) {
            return "You can see your real-time consumption on the main dashboard graph.";
        }

        // 7. Login/Account
        if (msgLower.contains("login")) {
            return "If you are locked out, please use the 'Forgot Password' link on the login page.";
        }

        // 8. Alerts
        if (msgLower.contains("alert")) {
            return "You can customize your consumption alerts in the Settings menu.";
        }

        // 9. Contact Info
        if (msgLower.contains("email")) {
            return "You can email our support team directly at support@energy-monitor.com.";
        }

        // 10. Solar Energy
        if (msgLower.contains("solar")) {
            return "We fully support solar panel integration! Connect your inverter to track production.";
        }


        return ollamaService.generateResponse(message);
    }


    private void sendToWebSocket(UUID senderId, UUID logicalRecipientId, UUID routingTargetId, String content) {
        ChatMessageResponse payload = new ChatMessageResponse();
        payload.setId(UUID.randomUUID());
        payload.setSenderId(senderId);
        payload.setRecipientId(logicalRecipientId); // Keeps the original recipient (The User)
        payload.setContent(content);
        payload.setTimestamp(LocalDateTime.now().toString());

        NotificationDTO notification = new NotificationDTO();
        notification.setType("CHAT");
        notification.setObjectId(routingTargetId); // Routes to Admin Inbox or Specific User
        notification.setPayload(payload);

        retryTemplate.execute(
                retryContext -> {
                    rabbitTemplate.convertAndSend(
                            RabbitMqConfig.EXCHANGE_NAME,
                            RabbitMqConfig.ROUTING_KEY,
                            notification
                    );
                    return null;
                },
                recoveryContext -> {
                    System.err.println("Failed to send notification to " + routingTargetId);
                    return null;
                }
        );
    }
}