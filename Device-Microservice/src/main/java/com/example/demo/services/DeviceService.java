package com.example.demo.services;

import com.example.demo.config.DeviceRabbitConfig;
import com.example.demo.dtos.DeviceDTO;
import com.example.demo.dtos.DeviceDetailsDTO;
import com.example.demo.dtos.MonitoredDeviceDTO;
import com.example.demo.dtos.builders.DeviceBuilder;
import com.example.demo.entities.Device;
import com.example.demo.entities.SyncUser;
import com.example.demo.entities.UserDevice;
import com.example.demo.handlers.exceptions.model.ResourceNotFoundException;
import com.example.demo.repositories.DeviceRepository;
import com.example.demo.repositories.SyncUserRepository;
import com.example.demo.repositories.UserDeviceRepository;
import jakarta.transaction.Transactional;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.retry.support.RetryTemplate;
import org.springframework.stereotype.Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DeviceService {
    private final DeviceRepository deviceRepository;
    private static final Logger LOGGER = LoggerFactory.getLogger(DeviceService.class);
    private final RabbitTemplate rabbitTemplate;
    private final RetryTemplate retryTemplate;

    private final UserDeviceRepository userDeviceRepository;

    private final SyncUserRepository syncUserRepository;


    public DeviceService(DeviceRepository deviceRepository,
                         RabbitTemplate rabbitTemplate,
                         RetryTemplate retryTemplate,
                         UserDeviceRepository userDeviceRepository,
                         SyncUserRepository syncUserRepository) {
        this.deviceRepository = deviceRepository;
        this.rabbitTemplate = rabbitTemplate;
        this.retryTemplate = retryTemplate;
        this.userDeviceRepository = userDeviceRepository;
        this.syncUserRepository = syncUserRepository;
    }

    public List<DeviceDTO> findDevices() {
        List<Device> devices = deviceRepository.findAll();
        if (devices.isEmpty()) return Collections.emptyList();

        List<UserDevice> assignments = userDeviceRepository.findAll();

        Map<UUID, UUID> deviceToUserMap = assignments.stream()
                .collect(Collectors.toMap(UserDevice::getDeviceId, UserDevice::getUserId));

        Set<UUID> userIds = new HashSet<>(deviceToUserMap.values());

        List<SyncUser> users = syncUserRepository.findAllById(userIds);


        Map<UUID, String> userToNameMap = users.stream()
                .collect(Collectors.toMap(SyncUser::getId, SyncUser::getName));


        return devices.stream().map(device -> {
            DeviceDTO dto = DeviceBuilder.toDeviceDTO(device);


            UUID assignedUserId = deviceToUserMap.get(device.getId());

            if (assignedUserId != null) {
                dto.setUserId(assignedUserId);

                dto.setAssignedUser(userToNameMap.get(assignedUserId));
            }

            return dto;
        }).collect(Collectors.toList());
    }

    public DeviceDetailsDTO findDeviceById(UUID id) {
        Optional<Device> prosumerOptional = deviceRepository.findById(id);
        if (!prosumerOptional.isPresent()) {
            LOGGER.error("Device with id {} was not found in db", id);
            throw new ResourceNotFoundException(Device.class.getSimpleName() + " with id: " + id);

        }
        return DeviceBuilder.toDeviceDetailsDTO(prosumerOptional.get());
    }

    @Transactional
    public UUID insert(DeviceDetailsDTO deviceDTO) {
        Device device = DeviceBuilder.toEntity(deviceDTO);


        device = deviceRepository.save(device);


        MonitoredDeviceDTO syncDTO = new MonitoredDeviceDTO(device.getId(), device.getName(), device.getMaximum_consumption());

        Device finalDevice = device;

        retryTemplate.execute(
                retryContext -> {
                    System.out.println("Attempting to sync device: " + finalDevice.getName());

                    rabbitTemplate.convertAndSend(
                            DeviceRabbitConfig.EXCHANGE_NAME,
                            DeviceRabbitConfig.ROUTING_KEY,
                            syncDTO
                    );

                    System.out.println("Sync successful.");


                    return null;
                },
                recoveryContext -> {
                    System.err.println("Failed to sync device after retries: " + finalDevice.getId());
                    return null;
                }
        );

        return device.getId();
    }

    public UUID update(UUID id, DeviceDetailsDTO deviceDTO) {
        Optional<Device> deviceOptional = deviceRepository.findById(id);

        if (!deviceOptional.isPresent()) {
            LOGGER.error("Device with id {} was not found in db", id);
            throw new ResourceNotFoundException(Device.class.getSimpleName() + " with id: " + id);
        }

        Device device = deviceOptional.get();

        if (!Objects.equals(device.getName(), deviceDTO.getName()))
            device.setName(deviceDTO.getName());

        if (!Objects.equals(device.getMaximum_consumption(), deviceDTO.getMaximum_consumption()))
            device.setMaximum_consumption(deviceDTO.getMaximum_consumption());

        deviceRepository.save(device);
        LOGGER.debug("Device with id {} was updated in db", device.getId());
        return device.getId();
    }

    public void delete(UUID id) {
        Optional<Device> deviceOptional = deviceRepository.findById(id);

        if (!deviceOptional.isPresent()) {
            LOGGER.error("Device with id {} was not found in db", id);
            throw new ResourceNotFoundException(Device.class.getSimpleName() + " with id: " + id);
        }

        Device device = deviceOptional.get();

        userDeviceRepository.deleteByDeviceId(id);

        deviceRepository.delete(device);
    }


    @Transactional
    public void assignDeviceToUser(UUID userId, UUID deviceId) {

        if (!deviceRepository.existsById(deviceId)) {
            throw new ResourceNotFoundException("Device with ID " + deviceId + " not found.");
        }


        Optional<UserDevice> existingAssignment = userDeviceRepository.findByDeviceId(deviceId);

        Optional<SyncUser> user = syncUserRepository.findSyncUserById(userId);
        if (user.isEmpty()) {
            throw new ResourceNotFoundException("User with ID" + userId + " not found.");
        }
        if (existingAssignment.isPresent()) {
            UserDevice assignment = existingAssignment.get();
            if (assignment.getUserId().equals(userId)) {
                LOGGER.warn("Device {} is already assigned to user {}. No action taken.", deviceId, userId);
                return;
            }

            LOGGER.info("Re-assigning device {} from user {} to user {}", deviceId, assignment.getUserId(), userId);
            assignment.setUserId(userId);
            userDeviceRepository.save(assignment);
        } else {
            LOGGER.info("Assigning new device {} to user {}", deviceId, userId);
            UserDevice newAssignment = new UserDevice(userId, deviceId);
            userDeviceRepository.save(newAssignment);
        }
    }


    public List<DeviceDTO> findDevicesByUserId(UUID userId) {

        List<UserDevice> userDevices = userDeviceRepository.findAllByUserId(userId);
        List<UUID> deviceIds = userDevices.stream()
                .map(UserDevice::getDeviceId)
                .collect(Collectors.toList());

        if (deviceIds.isEmpty()) {
            return Collections.emptyList();
        }

        List<Device> devices = deviceRepository.findAllById(deviceIds);

        return devices.stream()
                .map(DeviceBuilder::toDeviceDTO)
                .collect(Collectors.toList());
    }


    @Transactional
    public void deleteUserFromUserDevice(UUID userId) {
        userDeviceRepository.deleteUserDeviceByUserId(userId);
    }


    @Transactional
    public void unassignSpecificDevice(UUID userId, UUID deviceId) {

        Optional<UserDevice> assignment = userDeviceRepository.findByDeviceId(deviceId);

        if (assignment.isPresent()) {
            UserDevice userDevice = assignment.get();


            if (userDevice.getUserId().equals(userId)) {
                userDeviceRepository.delete(userDevice);
            } else {
                throw new RuntimeException("Device is assigned to a different user!");
            }
        } else {
            throw new RuntimeException("Device is not assigned to anyone.");
        }
    }

}
