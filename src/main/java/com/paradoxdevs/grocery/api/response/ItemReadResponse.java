package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
public class ItemReadResponse {
    private Long id;
    private String name;
    private String barcode;
    private String createdBy;
    private Instant createdDate;
    private String updatedBy;
    private Instant updatedDate;
    private List<ItemStoreResponse> stores = List.of();
}
