package com.example.demo.dtos;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;


import java.util.Objects;
import java.util.UUID;


public class DeviceDetailsDTO {

    private UUID id;

    @NotBlank(message = "name is required")
    private String name;

    private double maximum_consumption;


    public DeviceDetailsDTO() {
    }

    public DeviceDetailsDTO(String name) {
        this.name = name;
    }

    public DeviceDetailsDTO(UUID id, String name, double maximum_consumption) {
        this.id = id;
        this.name = name;
        this.maximum_consumption = maximum_consumption;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getMaximum_consumption() {
        return maximum_consumption;
    }

    public void setMaximum_consumption(double maximum_consumption) {
        this.maximum_consumption = maximum_consumption;
    }
}
