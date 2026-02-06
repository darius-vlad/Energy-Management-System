package com.example.demo.controllers;

import com.example.demo.dtos.HourlyEnergyDTO;
import com.example.demo.entities.MonitoringHourly;
import com.example.demo.repositories.MonitoringHourlyRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/")
public class MonitoringController {

    private final MonitoringHourlyRepository repository;

    public MonitoringController(MonitoringHourlyRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/device/{deviceId}")
    public ResponseEntity<List<HourlyEnergyDTO>> getDeviceHistory(
            @PathVariable UUID deviceId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        Instant startOfDay = date.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant endOfDay = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant();

        List<MonitoringHourly> entities = repository.findByDeviceIdAndTimestampBetween(deviceId, startOfDay, endOfDay);

        List<HourlyEnergyDTO> dtos = entities.stream()
                .map(e -> new HourlyEnergyDTO(
                        e.getDeviceId(),
                        e.getTotalConsumption(),
                        e.getTimestamp().toEpochMilli()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
}