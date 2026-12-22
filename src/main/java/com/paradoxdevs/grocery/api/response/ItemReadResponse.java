package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
public class ItemReadResponse {
    private Long id;
    private String name;
    private String barcode;
    private UUID createdBy;
    private Instant createdDate;
    private UUID updatedBy;
    private Instant updatedDate;
    private List<ItemStoreResponse> stores = List.of();
}
