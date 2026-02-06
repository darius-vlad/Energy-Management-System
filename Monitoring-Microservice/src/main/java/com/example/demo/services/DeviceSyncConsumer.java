package com.example.demo.services;

import com.example.demo.config.RabbitMqConfig;
import com.example.demo.dtos.MonitoredDeviceDTO;
import com.example.demo.entities.MonitoredDevice;
import com.example.demo.repositories.MonitoredDeviceRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class DeviceSyncConsumer {

    private final MonitoredDeviceRepository monitoredDeviceRepository;

    public DeviceSyncConsumer(MonitoredDeviceRepository monitoredDeviceRepository) {
        this.monitoredDeviceRepository = monitoredDeviceRepository;
    }

    @RabbitListener(queues = RabbitMqConfig.SYNC_QUEUE_NAME)
    public void receiveDeviceSync(MonitoredDeviceDTO dto) {
        try {
            System.out.println("Received Sync for Device: " + dto.getName());

            MonitoredDevice monitoredDevice = new MonitoredDevice();
            monitoredDevice.setId(dto.getId());
            monitoredDevice.setName(dto.getName());
            monitoredDevice.setMaximum_consumption(dto.getMaximum_consumption());

            monitoredDeviceRepository.save(monitoredDevice);

        } catch (Exception e) {
            System.err.println("Error syncing device: " + e.getMessage());
        }
    }
}