package com.example.demo.services;

import com.example.demo.entities.MonitoredDevice;
import com.example.demo.entities.MonitoringEntry;
import com.example.demo.repositories.MonitoredDeviceRepository;
import com.example.demo.repositories.MonitoringEntryRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class QueueListenerService {

    private final MonitoringEntryService monitoringEntryService;
    private final MonitoringEntryRepository monitoringEntryRepository;

    private final MonitoredDeviceRepository monitoredDeviceRepository;

    @Autowired
    public QueueListenerService(MonitoringEntryService monitoringEntryService, MonitoringEntryRepository monitoringEntryRepository, MonitoredDeviceRepository monitoredDeviceRepository) {
        this.monitoringEntryService = monitoringEntryService;
        this.monitoringEntryRepository = monitoringEntryRepository;
        this.monitoredDeviceRepository = monitoredDeviceRepository;
    }

    @RabbitListener(queues = "#{partitionQueue.name}")
    public void handleDeviceMessage(MonitoringEntry entry) {

        if (entry.getDeviceId() == null || entry.getMeasurementValue() < 0) {
            System.out.println("Ignoring invalid message: " + entry);
            return;
        }

        Optional<MonitoredDevice> device = monitoredDeviceRepository.findMonitoredDeviceById(entry.getDeviceId());
        if (device.isEmpty()) {
            System.out.println("Device with this id does not exist");
            return;
        }

        monitoringEntryRepository.save(entry);
        monitoringEntryService.processAndSaveMeasurement(entry);
    }
}
