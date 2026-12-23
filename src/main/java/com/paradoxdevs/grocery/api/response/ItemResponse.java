package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;

@Data
public class ItemResponse {
    private Long id;
    private String name;
    private String barcode;
    private String createdBy;
    private Instant createdDate;
    private String updatedBy;
    private Instant updatedDate;
}
