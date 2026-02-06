package com.example.demo.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.retry.backoff.ExponentialBackOffPolicy;
import org.springframework.retry.policy.SimpleRetryPolicy;
import org.springframework.retry.support.RetryTemplate;

@Configuration
public class DeviceRabbitConfig {

    public static final String EXCHANGE_NAME = "device.exchange";
    public static final String ROUTING_KEY = "device.create";

    public static final String AUTH_EXCHANGE_NAME = "auth.exchange";

    public static final String USER_SYNC_QUEUE = "device.user.sync.queue";
    public static final String AUTH_ROUTING_KEY = "person.create";


    public static final String DEVICE_USER_DELETE_QUEUE = "device.user.delete.queue";
    public static final String DELETE_ROUTING_KEY = "person.delete";


    @Bean
    public Queue userDeleteQueue() {
        return new Queue(DEVICE_USER_DELETE_QUEUE, true);
    }

    @Bean
    public Queue userSyncQueue() {
        return new Queue(USER_SYNC_QUEUE, true);
    }

    @Bean
    public TopicExchange authExchange() {
        return new TopicExchange(AUTH_EXCHANGE_NAME);
    }


    @Bean
    public Binding userSyncBinding(Queue userSyncQueue, TopicExchange authExchange) {
        return BindingBuilder.bind(userSyncQueue)
                .to(authExchange)
                .with(AUTH_ROUTING_KEY);
    }

    @Bean
    public Binding userDeleteBinding(Queue userDeleteQueue, TopicExchange authExchange) {
        return BindingBuilder.bind(userDeleteQueue)
                .to(authExchange)
                .with(DELETE_ROUTING_KEY);
    }

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(EXCHANGE_NAME);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }


    @Bean
    public RetryTemplate retryTemplate() {
        RetryTemplate retryTemplate = new RetryTemplate();


        ExponentialBackOffPolicy backOffPolicy = new ExponentialBackOffPolicy();
        backOffPolicy.setInitialInterval(1000);
        backOffPolicy.setMultiplier(2.0);
        backOffPolicy.setMaxInterval(10000);
        retryTemplate.setBackOffPolicy(backOffPolicy);

        SimpleRetryPolicy retryPolicy = new SimpleRetryPolicy();
        retryPolicy.setMaxAttempts(3);
        retryTemplate.setRetryPolicy(retryPolicy);

        return retryTemplate;
    }
}