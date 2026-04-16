package com.smartcampus.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {
    private long totalResources;
    private long activeResources;
    private long outOfServiceResources;
    private long totalBookings;
    private List<Map<String, Object>> topResources;
    private List<Map<String, Object>> peakBookingHours;
}
