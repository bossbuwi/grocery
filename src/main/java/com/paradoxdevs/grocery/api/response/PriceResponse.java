package com.paradoxdevs.grocery.api.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
public class PriceResponse {
    private Long id;
    private Long itemId;
    private Long storeId;
    private BigDecimal price;
    private String createdBy;
    private Instant createdDate;
    private String updatedBy;
    private Instant updatedDate;
}
