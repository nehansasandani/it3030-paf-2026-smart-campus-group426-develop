package com.smartcampus.backend.config;

import com.smartcampus.backend.model.*;
import com.smartcampus.backend.repository.ResourceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedResources(ResourceRepository resourceRepository) {
        return args -> {
            if (resourceRepository.count() > 0) {
                return;
            }

            resourceRepository.saveAll(List.of(
                    Resource.builder()
                            .name("Auditorium A1")
                            .type(ResourceType.LECTURE_HALL)
                            .capacity(250)
                            .location("Main Building, 1st Floor")
                            .status(ResourceStatus.ACTIVE)
                            .imageUrl("/campus_lecture_hall.png")
                            .availabilityWindows(List.of("Mon-Fri 08:00-18:00", "Sat 09:00-13:00"))
                            .description("Large lecture hall suitable for seminars, guest talks, and presentations.")
                            .featured(true)
                            .totalBookings(18)
                            .build(),
                    Resource.builder()
                            .name("Cyber Security Lab")
                            .type(ResourceType.LAB)
                            .capacity(40)
                            .location("Computing Block, 3rd Floor")
                            .status(ResourceStatus.ACTIVE)
                            .imageUrl("/campus_computer_lab.png")
                            .availabilityWindows(List.of("Mon-Fri 08:30-17:30"))
                            .description("Specialized lab with high-performance workstations for practical sessions.")
                            .featured(true)
                            .totalBookings(12)
                            .build(),
                    Resource.builder()
                            .name("Innovation Hub Room")
                            .type(ResourceType.MEETING_ROOM)
                            .capacity(12)
                            .location("Block C, 2nd Floor")
                            .status(ResourceStatus.ACTIVE)
                            .imageUrl("/campus_group_study.png")
                            .availabilityWindows(List.of("Mon-Sun 09:00-20:00"))
                            .description("Small collaboration room for project meetings and team discussions.")
                            .totalBookings(9)
                            .build(),
                    Resource.builder()
                            .name("Sony 4K Projector Pro")
                            .type(ResourceType.EQUIPMENT)
                            .capacity(null)
                            .location("IT Helpdesk")
                            .status(ResourceStatus.OUT_OF_SERVICE)
                            .imageUrl("/campus_library.png")
                            .availabilityWindows(List.of("Weekdays on request"))
                            .description("Portable projector for lectures and event screenings.")
                            .totalBookings(4)
                            .build(),
                    Resource.builder()
                            .name("Lecture Hall B2")
                            .type(ResourceType.LECTURE_HALL)
                            .capacity(120)
                            .location("Engineering Block, Ground Floor")
                            .status(ResourceStatus.ACTIVE)
                            .imageUrl("/campus_stadium.png")
                            .availabilityWindows(List.of("Mon-Fri 08:00-17:00"))
                            .description("Medium-size lecture hall with integrated audio system.")
                            .totalBookings(15)
                            .build()
            ));
        };
    }
}
