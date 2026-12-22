package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
public class ItemResponse {
    private Long id;
    private String name;
    private String barcode;
    private UUID createdBy;
    private Instant createdDate;
    private UUID updatedBy;
    private Instant updatedDate;
}
