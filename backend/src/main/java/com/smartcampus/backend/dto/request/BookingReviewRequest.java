package com.smartcampus.backend.dto.request;

import com.smartcampus.backend.model.BookingStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingReviewRequest {
    @NotNull
    private BookingStatus status;
    private String reason;
}
