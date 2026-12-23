package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.PriceHistoryResponse;
import com.paradoxdevs.grocery.entity.PriceHistoryEntry;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
public class PriceHistoryMapper {
    public PriceHistoryResponse toResponse(
            PriceHistoryEntry entry,
            Map<UUID, String> auditUsernames
    ) {
        PriceHistoryResponse response = new PriceHistoryResponse();
        response.setId(entry.getId());
        response.setPriceId(entry.getPriceId());
        response.setEventType(entry.getEventType());
        response.setOldItemId(entry.getOldItemId());
        response.setOldStoreId(entry.getOldStoreId());
        response.setOldPrice(entry.getOldPrice());
        response.setNewItemId(entry.getNewItemId());
        response.setNewStoreId(entry.getNewStoreId());
        response.setNewPrice(entry.getNewPrice());
        response.setChangedBy(entry.getChangedBy() == null
                ? null
                : auditUsernames.get(entry.getChangedBy()));
        response.setChangedDate(entry.getChangedDate());
        return response;
    }
}
