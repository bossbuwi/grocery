package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
public class StoreReadResponse {
    private Long id;
    private String name;
    private String createdBy;
    private Instant createdDate;
    private String updatedBy;
    private Instant updatedDate;
    private List<StoreItemResponse> items = List.of();
}
