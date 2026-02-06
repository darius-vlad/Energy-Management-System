package com.example.demo.repositories;

import com.example.demo.entities.UserDevice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserDeviceRepository extends JpaRepository<UserDevice, UUID> {
    boolean existsByUserIdAndDeviceId(UUID userId, UUID deviceId);

    List<UserDevice> findAllByUserId(UUID userId);

    void deleteUserDeviceByUserId(UUID userId);

    Optional<UserDevice> findByDeviceId(UUID deviceId);

    void deleteByDeviceId(UUID deviceId);

}
