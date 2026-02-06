package com.example.demo.services;

import com.example.demo.models.OllamaRequest;
import com.example.demo.models.OllamaResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class OllamaService {

    private final WebClient webClient;

    @Value("${ollama.model:mistral}")
    private String aiModel;


    public OllamaService(WebClient.Builder webClientBuilder, @Value("${ollama.api.url:http://localhost:11434}") String ollamaApiUrl) {
        this.webClient = webClientBuilder
                .baseUrl(ollamaApiUrl)
                .build();
    }


    public String generateResponse(String userMessage) {
        System.out.println("Ollama Service (WebClient): Generating response for: " + userMessage);

        String systemContext = "You are a helpful customer support agent for an energy monitoring system. " +
                "Keep your answers brief and professional. User asks: ";


        OllamaRequest request = new OllamaRequest(
                aiModel,
                systemContext + userMessage,
                null,
                0.7,
                false
        );

        try {
            OllamaResponse response = webClient.post()
                    .uri("/api/generate")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(OllamaResponse.class)
                    .block();

            if (response != null && response.getResponse() != null) {
                return response.getResponse();
            } else {
                return "I am having trouble accessing my knowledge base right now.";
            }

        } catch (Exception e) {
            System.err.println("Ollama Connection Error: " + e.getMessage());
            return "I am currently unavailable. Please try again later.";
        }
    }
}