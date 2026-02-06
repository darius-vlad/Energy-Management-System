package com.example.demo.services;

import com.example.demo.config.RabbitMqConfig;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.retry.support.RetryTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class RoutingService {

    private final RabbitTemplate rabbitTemplate;
    private final RetryTemplate retryTemplate;

    @Value("${app.queue.partitions:2}")
    private int numberOfPartitions;

    public RoutingService(RabbitTemplate rabbitTemplate, RetryTemplate retryTemplate) {
        this.rabbitTemplate = rabbitTemplate;
        this.retryTemplate = retryTemplate;
    }

    @RabbitListener(queues = RabbitMqConfig.CENTRAL_QUEUE)
    public void processMeasurement(Map<String, Object> measurement) {
        try {

            String deviceIdStr = (String) measurement.get("device_id");

            if (deviceIdStr == null) {

                deviceIdStr = (String) measurement.get("deviceId");
            }

            if (deviceIdStr == null) {
                System.err.println("LB: Received message without device_id");
                return;
            }


            int hash = Math.abs(UUID.fromString(deviceIdStr).hashCode());


            int partitionIndex = hash % numberOfPartitions;


            String routingKey = "sensor.data." + partitionIndex;

            System.out.println("LB: Routing " + deviceIdStr + " -> Partition " + partitionIndex);

     
            String finalDeviceIdStr = deviceIdStr;
            retryTemplate.execute(
                    retryContext -> {
                        rabbitTemplate.convertAndSend(RabbitMqConfig.PARTITION_EXCHANGE, routingKey, measurement);
                        return null;
                    },
                    recoveryContext -> {
                        System.err.println("LB: Failed to route message for " + finalDeviceIdStr + " after retries.");

                        return null;
                    }
            );

        } catch (Exception e) {
            System.err.println("LB: Error processing message: " + e.getMessage());
        }
    }
}