package com.example.demo.services;

import com.example.demo.services.AuthService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class AuthCredentialsCleanupConsumer {

    private final AuthService authService;

    public AuthCredentialsCleanupConsumer(AuthService authService) {
        this.authService = authService;
    }

    @RabbitListener(queues = "auth.person.delete.queue")
    public void handlePersonDeletion(UUID personId) {
        System.out.println("Received delete request for person: " + personId);
        try {
            authService.deleteCredentialsForPerson(personId);
        } catch (Exception e) {
            System.err.println("Error deleting credentials: " + e.getMessage());
        }
    }
}