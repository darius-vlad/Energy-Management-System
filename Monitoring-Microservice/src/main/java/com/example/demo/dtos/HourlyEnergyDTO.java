package com.example.demo.dtos;

import java.util.UUID;

public class HourlyEnergyDTO {
    private UUID deviceId;
    private double totalConsumption;
    private long timestamp;

    public HourlyEnergyDTO() {
    }

    public HourlyEnergyDTO(UUID deviceId, double totalConsumption, long timestamp) {
        this.deviceId = deviceId;
        this.totalConsumption = totalConsumption;
        this.timestamp = timestamp;
    }

    public UUID getDeviceId() {
        return deviceId;
    }

    public void setDeviceId(UUID deviceId) {
        this.deviceId = deviceId;
    }

    public double getTotalConsumption() {
        return totalConsumption;
    }

    public void setTotalConsumption(double totalConsumption) {
        this.totalConsumption = totalConsumption;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(long timestamp) {
        this.timestamp = timestamp;
    }
}