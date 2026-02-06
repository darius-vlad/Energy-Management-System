package com.example.demo.services;

import com.example.demo.dtos.NotificationDTO;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }


    public void dispatchNotification(NotificationDTO notification) {
        UUID targetId = notification.getObjectId();
        Object payload = notification.getPayload();

        System.out.println("Routing Notification Type: " + notification.getType() + " for Target ID: " + targetId);

        switch (notification.getType()) {
            case "ENERGY":
                messagingTemplate.convertAndSend("/topic/energy-updates/" + targetId, payload);
                break;

            case "ALERT":
                messagingTemplate.convertAndSend("/topic/alerts/" + targetId, payload);
                break;

            case "CHAT":
                messagingTemplate.convertAndSend("/topic/chat/" + targetId, payload);
                break;

            case "TYPING":
                messagingTemplate.convertAndSend("/topic/chat/" + targetId + "/typing", payload);
                break;

            default:
                System.err.println("Unknown notification type received: " + notification.getType());
        }
    }
}