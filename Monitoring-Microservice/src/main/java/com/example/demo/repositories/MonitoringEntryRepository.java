package com.example.demo.repositories;

import com.example.demo.entities.MonitoringEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface MonitoringEntryRepository extends JpaRepository<MonitoringEntry, UUID> {
}
