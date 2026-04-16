package com.smartcampus.backend.services;

import com.smartcampus.backend.dto.request.BookingRequest;
import com.smartcampus.backend.dto.request.BookingReviewRequest;
import com.smartcampus.backend.model.*;
import com.smartcampus.backend.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ResourceService resourceService;

    @Autowired
    private UserService userService;

    public Booking create(BookingRequest request) {
        Resource resource = resourceService.getById(request.getResourceId());
        User currentUser = userService.getCurrentUser();

        if (resource.getStatus() != ResourceStatus.ACTIVE) {
            throw new RuntimeException("This resource is currently unavailable for booking");
        }

        if (request.getStartTime().isAfter(request.getEndTime()) || request.getStartTime().equals(request.getEndTime())) {
            throw new RuntimeException("End time must be later than start time");
        }

        if (request.getExpectedAttendees() != null && resource.getCapacity() != null && request.getExpectedAttendees() > resource.getCapacity()) {
            throw new RuntimeException("Expected attendees exceed resource capacity");
        }

        List<Booking> sameDayBookings = bookingRepository.findByResourceIdAndBookingDate(resource.getId(), request.getBookingDate());
        boolean hasConflict = sameDayBookings.stream()
                .filter(booking -> booking.getStatus() == BookingStatus.PENDING || booking.getStatus() == BookingStatus.APPROVED)
                .anyMatch(existing -> request.getStartTime().isBefore(existing.getEndTime())
                        && request.getEndTime().isAfter(existing.getStartTime()));

        if (hasConflict) {
            throw new RuntimeException("This time slot overlaps with an existing booking");
        }

        Booking booking = Booking.builder()
                .resourceId(resource.getId())
                .resourceName(resource.getName())
                .userId(currentUser.getId())
                .userEmail(currentUser.getEmail())
                .userName(currentUser.getName())
                .bookingDate(request.getBookingDate())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .purpose(request.getPurpose())
                .expectedAttendees(request.getExpectedAttendees())
                .status(BookingStatus.PENDING)
                .build();

        resourceService.incrementBookingCount(resource.getId());
        return bookingRepository.save(booking);
    }

    public List<Booking> getCurrentUserBookings() {
        return bookingRepository.findByUserEmailOrderByCreatedAtDesc(userService.getCurrentUser().getEmail());
    }

    public List<Booking> getAll() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }

    public Booking review(String id, BookingReviewRequest request) {
        Booking booking = bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));

        if (request.getStatus() != BookingStatus.APPROVED && request.getStatus() != BookingStatus.REJECTED && request.getStatus() != BookingStatus.CANCELLED) {
            throw new RuntimeException("Invalid booking status update");
        }

        booking.setStatus(request.getStatus());
        booking.setReviewReason(request.getReason());
        return bookingRepository.save(booking);
    }
}
