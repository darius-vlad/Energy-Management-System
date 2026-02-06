package com.example.demo.dtos;


import jakarta.persistence.Column;

public class RegisterRequestDTO {
    private String username;
    private String password;

    private String name;


    private String address;

    private int age;

    public RegisterRequestDTO(String username, String password, String name, String address, int age) {
        this.username = username;
        this.password = password;
        this.name = name;
        this.address = address;
        this.age = age;
    }

    public RegisterRequestDTO() {
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }
}
