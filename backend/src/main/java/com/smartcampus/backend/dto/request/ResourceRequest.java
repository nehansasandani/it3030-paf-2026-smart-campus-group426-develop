package com.smartcampus.backend.dto.request;

import com.smartcampus.backend.model.ResourceStatus;
import com.smartcampus.backend.model.ResourceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class ResourceRequest {
    @NotBlank
    private String name;
    @NotNull
    private ResourceType type;
    private Integer capacity;
    @NotBlank
    private String location;
    @NotNull
    private ResourceStatus status;
    private String imageUrl;
    private List<String> availabilityWindows;
    private String description;
    private Boolean featured;
}
