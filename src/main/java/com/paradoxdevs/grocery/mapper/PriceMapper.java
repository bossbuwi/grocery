package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.PriceResponse;
import com.paradoxdevs.grocery.entity.Price;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
public class PriceMapper {
    public PriceResponse toResponse(Price price, Map<UUID, String> auditUsernames) {
        PriceResponse response = new PriceResponse();
        response.setId(price.getId());
        response.setItemId(price.getItem().getId());
        response.setStoreId(price.getStore().getId());
        response.setPrice(price.getPrice());
        response.setCreatedBy(username(price.getCreatedBy(), auditUsernames));
        response.setCreatedDate(price.getCreatedDate());
        response.setUpdatedBy(username(price.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(price.getUpdatedDate());
        return response;
    }

    private String username(UUID userUuid, Map<UUID, String> auditUsernames) {
        return userUuid == null ? null : auditUsernames.get(userUuid);
    }
}
