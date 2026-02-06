package com.example.demo.controllers;

import com.example.demo.dtos.DeviceDTO;
import com.example.demo.dtos.DeviceDetailsDTO;
import com.example.demo.security.CustomUserPrincipal;
import com.example.demo.services.DeviceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/device")
@Validated
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DeviceDTO>> getDevices() {
        return ResponseEntity.ok(deviceService.findDevices());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> create(@Valid @RequestBody DeviceDetailsDTO device) {
        UUID id = deviceService.insert(device);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(id)
                .toUri();
        return ResponseEntity.created(location).build(); // 201 + Location header
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DeviceDetailsDTO> getDevice(@PathVariable UUID id) {
        return ResponseEntity.ok(deviceService.findDeviceById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updateDevice(@PathVariable UUID id, @RequestBody DeviceDetailsDTO device) {
        deviceService.update(id, device);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(id)
                .toUri();
        return ResponseEntity.created(location).build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDevice(@PathVariable UUID id) {
        deviceService.delete(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/assign/{userId}/{deviceId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> assignDeviceToUser(@PathVariable UUID userId, @PathVariable UUID deviceId) {
        try {
            deviceService.assignDeviceToUser(userId, deviceId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @PostMapping("/unassign/{userId}/{deviceId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> unassignDeviceToUser(@PathVariable UUID userId, @PathVariable UUID deviceId) {
        try {

            deviceService.unassignSpecificDevice(userId, deviceId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @GetMapping("/my-devices")
    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    public ResponseEntity<List<DeviceDTO>> getDevicesForUser() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();


        CustomUserPrincipal principal = (CustomUserPrincipal) authentication.getPrincipal();

        UUID currentUserId = principal.getId();

        List<DeviceDTO> devices = deviceService.findDevicesByUserId(currentUserId);

        return ResponseEntity.ok(devices);
    }


    @DeleteMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUserFromUserDevice(@PathVariable UUID userId) {
        System.out.println("WE GOT HERE");
        deviceService.deleteUserFromUserDevice(userId);
        return ResponseEntity.ok().build();
    }


}
