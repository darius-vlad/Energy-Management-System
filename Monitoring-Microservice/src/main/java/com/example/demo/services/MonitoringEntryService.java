package com.example.demo.services;

import com.example.demo.config.RabbitMqConfig; // Make sure to import your RabbitMqConfig
import com.example.demo.dtos.HourlyEnergyDTO;
import com.example.demo.dtos.NotificationDTO; // Import the shared NotificationDTO
import com.example.demo.entities.MonitoredDevice; // Import MonitoredDevice entity
import com.example.demo.entities.MonitoringEntry;
import com.example.demo.entities.MonitoringHourly;
import com.example.demo.repositories.MonitoredDeviceRepository; // Import the repository
import com.example.demo.repositories.MonitoringHourlyRepository;
import jakarta.transaction.Transactional;
import org.springframework.amqp.rabbit.core.RabbitTemplate; // Import RabbitTemplate
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
public class MonitoringEntryService {

    private final MonitoringHourlyRepository monitoringHourlyRepository;

    private final MonitoredDeviceRepository monitoredDeviceRepository;


    private final RabbitTemplate rabbitTemplate;

    @Autowired
    public MonitoringEntryService(MonitoringHourlyRepository monitoringHourlyRepository,
                                  MonitoredDeviceRepository monitoredDeviceRepository, // Inject Repo
                                  RabbitTemplate rabbitTemplate) { // Inject RabbitTemplate
        this.monitoringHourlyRepository = monitoringHourlyRepository;
        this.monitoredDeviceRepository = monitoredDeviceRepository;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Transactional
    public void processAndSaveMeasurement(MonitoringEntry measurement) {

        Instant startOfHour = measurement.getTimestamp().toInstant().truncatedTo(ChronoUnit.HOURS);


        Optional<MonitoringHourly> existingRecordOpt = monitoringHourlyRepository.findByDeviceIdAndTimestamp(
                measurement.getDeviceId(),
                startOfHour
        );

        MonitoringHourly recordToSave;
        if (existingRecordOpt.isPresent()) {
            recordToSave = existingRecordOpt.get();
            double newTotal = recordToSave.getTotalConsumption() + measurement.getMeasurementValue();
            recordToSave.setTotalConsumption(newTotal);
        } else {
            recordToSave = new MonitoringHourly();
            recordToSave.setDeviceId(measurement.getDeviceId());
            recordToSave.setTimestamp(startOfHour);
            recordToSave.setTotalConsumption(measurement.getMeasurementValue());
        }

        MonitoringHourly savedRecord = monitoringHourlyRepository.save(recordToSave);


        HourlyEnergyDTO dto = new HourlyEnergyDTO(
                savedRecord.getDeviceId(),
                savedRecord.getTotalConsumption(),
                savedRecord.getTimestamp().toEpochMilli()
        );


        NotificationDTO graphNotification = new NotificationDTO(
                "ENERGY",
                savedRecord.getDeviceId(),
                dto
        );

        rabbitTemplate.convertAndSend(
                RabbitMqConfig.NOTIFICATION_EXCHANGE,
                RabbitMqConfig.NOTIFICATION_ROUTING_KEY,
                graphNotification
        );

        System.out.println("Sent graph update to Queue for device: " + savedRecord.getDeviceId());

        checkAndAlert(savedRecord);
    }

    private void checkAndAlert(MonitoringHourly currentRecord) {

        Optional<MonitoredDevice> deviceOpt = monitoredDeviceRepository.findById(currentRecord.getDeviceId());

        if (deviceOpt.isPresent()) {
            MonitoredDevice device = deviceOpt.get();

            if (currentRecord.getTotalConsumption() > device.getMaximum_consumption()) {

                String alertMessage = "High Energy Usage! You have exceeded the limit of "
                        + device.getMaximum_consumption() + "kWh" + " for the device "+ device.getName();


                NotificationDTO alertNotification = new NotificationDTO(
                        "ALERT",
                        device.getId(),
                        alertMessage
                );


                rabbitTemplate.convertAndSend(
                        RabbitMqConfig.NOTIFICATION_EXCHANGE,
                        RabbitMqConfig.NOTIFICATION_ROUTING_KEY,
                        alertNotification
                );

                System.out.println("ALERT sent to Queue for device: " + device.getId());
            }
        }
    }
}