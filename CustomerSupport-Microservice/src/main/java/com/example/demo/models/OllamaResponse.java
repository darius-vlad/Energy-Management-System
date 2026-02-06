package com.example.demo.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonIgnoreProperties(ignoreUnknown = true)
public class OllamaResponse {

    private String model;
    private String response;

    @JsonProperty("created_at")
    private String createdAt;

    private Boolean done;

    public OllamaResponse() {
    }

    public OllamaResponse(String model, String response, String createdAt, Boolean done) {
        this.model = model;
        this.response = response;
        this.createdAt = createdAt;
        this.done = done;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getResponse() {
        return response;
    }

    public void setResponse(String response) {
        this.response = response;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getDone() {
        return done;
    }

    public void setDone(Boolean done) {
        this.done = done;
    }
}