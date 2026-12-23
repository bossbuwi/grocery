package com.paradoxdevs.grocery.api.response;

import com.paradoxdevs.grocery.entity.PriceHistoryEventType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
public class PriceHistoryResponse {
    private Long id;
    private Long priceId;
    private PriceHistoryEventType eventType;
    private Long oldItemId;
    private Long oldStoreId;
    private BigDecimal oldPrice;
    private Long newItemId;
    private Long newStoreId;
    private BigDecimal newPrice;
    private String changedBy;
    private Instant changedDate;
}
