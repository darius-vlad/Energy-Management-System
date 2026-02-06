package com.example.demo.models;

import com.fasterxml.jackson.annotation.JsonProperty;

public class OllamaRequest {
    private String model;
    private String prompt;

    @JsonProperty("num_predict")
    private Integer numPredict;

    private Double temperature;
    private Boolean stream;

    public OllamaRequest() {
    }

    public OllamaRequest(String model, String prompt, Integer numPredict, Double temperature, Boolean stream) {
        this.model = model;
        this.prompt = prompt;
        this.numPredict = numPredict;
        this.temperature = temperature;
        this.stream = stream;
    }


    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }

    public Integer getNumPredict() { return numPredict; }
    public void setNumPredict(Integer numPredict) { this.numPredict = numPredict; }

    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }

    public Boolean getStream() { return stream; }
    public void setStream(Boolean stream) { this.stream = stream; }
}