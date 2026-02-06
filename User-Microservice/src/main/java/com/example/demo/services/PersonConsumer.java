package com.example.demo.services;

import com.example.demo.config.RabbitMqConfig;
import com.example.demo.dtos.PersonDetailsDTO;
import com.example.demo.entities.Person;
import com.example.demo.repositories.PersonRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;



@Component
public class PersonConsumer {

    private final PersonRepository personRepository;

    public PersonConsumer(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    @RabbitListener(queues = RabbitMqConfig.QUEUE_NAME)
    @Transactional
    public void receiveMessage(PersonDetailsDTO personDetailsDTO) {
        try {
            System.out.println("Received Message to create person: " + personDetailsDTO.getName());

            Person person = new Person();

            person.setId(personDetailsDTO.getId());

            person.setName(personDetailsDTO.getName());
            person.setAddress(personDetailsDTO.getAddress());
            person.setAge(personDetailsDTO.getAge());
            person.setCredentialsId(personDetailsDTO.getCredentialsId());

            personRepository.save(person);

            System.out.println("Person created successfully via RabbitMQ");

        } catch (Exception e) {
            System.err.println("Error processing message: " + e.getMessage());
            throw e;
        }
    }
}