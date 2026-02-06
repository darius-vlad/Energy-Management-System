package com.example.demo.controllers;

import com.example.demo.config.RabbitMqConfig;
import com.example.demo.dtos.LoginRequestDTO;
import com.example.demo.dtos.PersonDetailsDTO;
import com.example.demo.dtos.RegisterRequestDTO;
import com.example.demo.entities.User;
import com.example.demo.services.AuthService;
import com.example.demo.services.JwtService;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.retry.support.RetryTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RequestMapping("/auth")
@RestController
public class AuthController {

    private final JwtService jwtService;
    private final AuthService authService;
    private final AmqpTemplate rabbitTemplate;
    private final RetryTemplate retryTemplate;

    @Autowired
    public AuthController(JwtService jwtService, AuthService authService,
                          AmqpTemplate rabbitTemplate, RetryTemplate retryTemplate) {
        this.jwtService = jwtService;
        this.authService = authService;
        this.rabbitTemplate = rabbitTemplate;
        this.retryTemplate = retryTemplate;
    }

    @PostMapping("/signup")
    public ResponseEntity<User> register(@RequestBody RegisterRequestDTO requestDTO) {


        User registeredUser = authService.signup(requestDTO);


        UUID personId = UUID.randomUUID();
        registeredUser.setPersonId(personId);


        registeredUser.setSyncStatus("PENDING");
        authService.updateUser(registeredUser);

        PersonDetailsDTO personDetailsDTO = new PersonDetailsDTO();
        personDetailsDTO.setId(personId);
        personDetailsDTO.setAddress(requestDTO.getAddress());
        personDetailsDTO.setCredentialsId(registeredUser.getId());
        personDetailsDTO.setName(requestDTO.getName());
        personDetailsDTO.setAge(requestDTO.getAge());


        retryTemplate.execute(
                retryContext -> {
                    System.out.println("Sending to RabbitMQ...");
                    rabbitTemplate.convertAndSend(
                            RabbitMqConfig.EXCHANGE_NAME,
                            RabbitMqConfig.ROUTING_KEY,
                            personDetailsDTO
                    );


                    registeredUser.setSyncStatus("SYNCED");
                    authService.updateUser(registeredUser);
                    return null;
                },
                recoveryContext -> {

                    System.err.println("Failed to send to RabbitMQ after retries.");

                    registeredUser.setSyncStatus("FAILED");
                    authService.updateUser(registeredUser);
                    return null;
                }
        );

        return ResponseEntity.ok(registeredUser);
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequestDTO requestDTO) {
        User authenticatedUser = authService.login(requestDTO);
        String jwtToken = jwtService.generateToken(authenticatedUser, authenticatedUser.getPersonId());
        return ResponseEntity.ok(jwtToken);
    }

    @DeleteMapping("/delete-credentials")
    public ResponseEntity<Void> deleteCredentials(@RequestParam UUID id) {
        authService.deleteCredentialsForPerson(id);
        return ResponseEntity.noContent().build();
    }
}