package com.example.demo.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.io.Serializable;
import java.util.UUID;

@Entity
public class SyncUser implements Serializable {

    private static final long serialVersionUID = 1L;
    @Id
    @JdbcTypeCode(SqlTypes.UUID)
    private UUID id;

    private String name;

    public SyncUser(UUID id, String name) {
        this.id = id;
        this.name = name;
    }

    public SyncUser() {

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
}
