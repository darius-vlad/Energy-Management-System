package com.example.demo.services;

import com.example.demo.config.DeviceRabbitConfig;
import com.example.demo.dtos.PersonDetailsDTO;
import com.example.demo.entities.SyncUser;
import com.example.demo.repositories.SyncUserRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class UserSyncConsumer {

    private final SyncUserRepository userRepository;

    public UserSyncConsumer(SyncUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @RabbitListener(queues = DeviceRabbitConfig.USER_SYNC_QUEUE)
    public void syncUser(PersonDetailsDTO personDTO) {
        try {

            System.out.println("Syncing User: " + personDTO.getName());

            SyncUser user = new SyncUser();
            user.setId(personDTO.getId());
            user.setName(personDTO.getName());

            userRepository.save(user);

        } catch (Exception e) {
            System.err.println("Error syncing user: " + e.getMessage());
        }
    }


    @RabbitListener(queues = "device.user.delete.queue")
    public void deleteUser(UUID personId) {
        try {
            System.out.println("Deleting Synced User: " + personId);
            userRepository.deleteById(personId);
        } catch (Exception e) {
            System.err.println("Error deleting synced user: " + e.getMessage());
        }
    }
}
