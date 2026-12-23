package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;

@Data
public class StoreResponse {
    private Long id;
    private String name;
    private String createdBy;
    private Instant createdDate;
    private String updatedBy;
    private Instant updatedDate;
}
