package com.example.demo.dtos;

import java.util.UUID;

public class MonitoredDeviceDTO {
    private UUID id;
    private String name;

    private double maximum_consumption;

    public MonitoredDeviceDTO() {
    }

    public MonitoredDeviceDTO(UUID id, String name, double maximum_consumption) {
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