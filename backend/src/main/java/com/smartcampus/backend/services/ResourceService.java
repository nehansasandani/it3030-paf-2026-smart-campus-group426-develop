package com.smartcampus.backend.services;

import com.smartcampus.backend.dto.request.ResourceRequest;
import com.smartcampus.backend.dto.response.AnalyticsResponse;
import com.smartcampus.backend.model.*;
import com.smartcampus.backend.repository.BookingRepository;
import com.smartcampus.backend.repository.ResourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ResourceService {

    @Autowired
    private ResourceRepository resourceRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public List<Resource> getAll(String search, ResourceType type, ResourceStatus status, String location, Integer minCapacity) {
        return resourceRepository.findAll().stream()
                .filter(resource -> search == null || search.isBlank() ||
                        resource.getName().toLowerCase().contains(search.toLowerCase()) ||
                        Optional.ofNullable(resource.getDescription()).orElse("").toLowerCase().contains(search.toLowerCase()) ||
                        Optional.ofNullable(resource.getLocation()).orElse("").toLowerCase().contains(search.toLowerCase()))
                .filter(resource -> type == null || resource.getType() == type)
                .filter(resource -> status == null || resource.getStatus() == status)
                .filter(resource -> location == null || location.isBlank() || Optional.ofNullable(resource.getLocation()).orElse("").toLowerCase().contains(location.toLowerCase()))
                .filter(resource -> minCapacity == null || (resource.getCapacity() != null && resource.getCapacity() >= minCapacity))
                .sorted(Comparator.comparing(Resource::getFeatured).reversed()
                        .thenComparing(Resource::getTotalBookings, Comparator.reverseOrder())
                        .thenComparing(Resource::getName))
                .collect(Collectors.toList());
    }

    public Resource getById(String id) {
        return resourceRepository.findById(id).orElseThrow(() -> new RuntimeException("Resource not found"));
    }

    public Resource create(ResourceRequest request) {
        resourceRepository.findByNameIgnoreCase(request.getName()).ifPresent(existing -> {
            throw new RuntimeException("A resource with this name already exists");
        });

        Resource resource = Resource.builder()
                .name(request.getName().trim())
                .type(request.getType())
                .capacity(request.getCapacity())
                .location(request.getLocation().trim())
                .status(request.getStatus())
                .imageUrl(request.getImageUrl())
                .availabilityWindows(request.getAvailabilityWindows())
                .description(request.getDescription())
                .featured(Boolean.TRUE.equals(request.getFeatured()))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return resourceRepository.save(resource);
    }

    public Resource update(String id, ResourceRequest request) {
        Resource resource = getById(id);
        resource.setName(request.getName().trim());
        resource.setType(request.getType());
        resource.setCapacity(request.getCapacity());
        resource.setLocation(request.getLocation().trim());
        resource.setStatus(request.getStatus());
        resource.setImageUrl(request.getImageUrl());
        resource.setAvailabilityWindows(request.getAvailabilityWindows());
        resource.setDescription(request.getDescription());
        resource.setFeatured(Boolean.TRUE.equals(request.getFeatured()));
        resource.setUpdatedAt(LocalDateTime.now());
        return resourceRepository.save(resource);
    }

    public void delete(String id) {
        resourceRepository.deleteById(id);
    }

    public void incrementBookingCount(String resourceId) {
        Resource resource = getById(resourceId);
        resource.setTotalBookings((resource.getTotalBookings() == null ? 0 : resource.getTotalBookings()) + 1);
        resource.setUpdatedAt(LocalDateTime.now());
        resourceRepository.save(resource);
    }

    public AnalyticsResponse getAnalytics() {
        List<Resource> resources = resourceRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();

        List<Map<String, Object>> topResources = resources.stream()
                .sorted(Comparator.comparing(Resource::getTotalBookings, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(resource -> Map.of(
                        "name", resource.getName(),
                        "type", resource.getType() == null ? "OTHER" : resource.getType().name(),
                        "count", resource.getTotalBookings() == null ? 0 : resource.getTotalBookings()
                ))
                .collect(Collectors.toList());

        Map<String, Long> groupedHours = bookings.stream()
                .filter(booking -> booking.getStartTime() != null)
                .collect(Collectors.groupingBy(booking -> String.format("%02d:00", booking.getStartTime().getHour()), Collectors.counting()));

        List<Map<String, Object>> peakHours = groupedHours.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> Map.of("hour", entry.getKey(), "count", entry.getValue()))
                .collect(Collectors.toList());

        return AnalyticsResponse.builder()
                .totalResources(resources.size())
                .activeResources(resources.stream().filter(r -> r.getStatus() == ResourceStatus.ACTIVE).count())
                .outOfServiceResources(resources.stream().filter(r -> r.getStatus() == ResourceStatus.OUT_OF_SERVICE).count())
                .totalBookings(bookings.size())
                .topResources(topResources)
                .peakBookingHours(peakHours)
                .build();
    }
}
