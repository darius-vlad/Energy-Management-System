package com.example.demo.dtos;

import java.util.UUID;

public class NotificationDTO {
    private String type;
    private UUID objectId;

    private Object payload;


    public NotificationDTO() {
    }

    public NotificationDTO(String type, UUID objectId, Object payload) {
        this.type = type;
        this.objectId = objectId;
        this.payload = payload;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public UUID getObjectId() {
        return objectId;
    }

    public void setObjectId(UUID objectId) {
        this.objectId = objectId;
    }

    public Object getPayload() {
        return payload;
    }

    public void setPayload(Object payload) {
        this.payload = payload;
    }
}
