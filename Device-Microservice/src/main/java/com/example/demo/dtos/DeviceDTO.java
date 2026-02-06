package com.example.demo.dtos;


import java.util.Objects;
import java.util.UUID;


public class DeviceDTO {

    private UUID id;
    private String name;

    private double maximum_consumption;

    private String assignedUser;

    private UUID userId;

    public DeviceDTO() {
    }

    public DeviceDTO(UUID id, String name, double maximum_consumption) {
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

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof DeviceDTO deviceDTO)) return false;
        return Objects.equals(id, deviceDTO.id) && Objects.equals(name, deviceDTO.name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, name);
    }


    public String getAssignedUser() {
        return assignedUser;
    }

    public void setAssignedUser(String assignedUser) {
        this.assignedUser = assignedUser;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }
}
