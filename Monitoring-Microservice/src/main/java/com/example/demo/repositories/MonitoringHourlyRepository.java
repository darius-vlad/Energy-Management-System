package com.example.demo.repositories;

import com.example.demo.entities.MonitoringHourly;
import io.swagger.v3.oas.models.media.UUIDSchema;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MonitoringHourlyRepository extends JpaRepository<MonitoringHourly, Long> {

    public Optional<MonitoringHourly> findByDeviceIdAndTimestamp(UUID deviceId, Instant timestamp);

    List<MonitoringHourly> findByDeviceIdAndTimestampBetween(UUID deviceId, Instant start, Instant end);
}
