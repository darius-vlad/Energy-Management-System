package com.example.demo.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {


    public static final String SYNC_QUEUE_NAME = "device.sync.queue";
    public static final String EXCHANGE_NAME = "device.exchange";
    public static final String ROUTING_KEY = "device.create";

    public static final String NOTIFICATION_EXCHANGE = "notification.exchange";
    public static final String NOTIFICATION_QUEUE = "notification.queue";
    public static final String NOTIFICATION_ROUTING_KEY = "notification.routing";


    public static final String SENSOR_EXCHANGE = "sensor.exchange";


    @Value("${consumer.partition:0}")
    private int partitionId;


    @Bean
    public Queue partitionQueue() {
        return new Queue("ingest.queue." + partitionId, true);
    }

    @Bean
    public TopicExchange sensorExchange() {
        return new TopicExchange(SENSOR_EXCHANGE);
    }


    @Bean
    public Binding partitionBinding(Queue partitionQueue, TopicExchange sensorExchange) {
        return BindingBuilder.bind(partitionQueue)
                .to(sensorExchange)
                .with("sensor.data." + partitionId);
    }


    @Bean
    public Queue deviceSyncQueue() {
        return new Queue(SYNC_QUEUE_NAME, true);
    }

    @Bean
    public TopicExchange deviceExchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public Binding binding(Queue deviceSyncQueue, TopicExchange deviceExchange) {
        return BindingBuilder.bind(deviceSyncQueue)
                .to(deviceExchange)
                .with(ROUTING_KEY);
    }

    @Bean
    public Queue notificationQueue() {
        return new Queue(NOTIFICATION_QUEUE, true);
    }

    @Bean
    public TopicExchange notificationExchange() {
        return new TopicExchange(NOTIFICATION_EXCHANGE);
    }

    @Bean
    public Binding notificationBinding(Queue notificationQueue,
                                       @Qualifier("notificationExchange") TopicExchange notificationExchange) {
        return BindingBuilder.bind(notificationQueue)
                .to(notificationExchange)
                .with(NOTIFICATION_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}