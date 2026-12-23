package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.StoreItemResponse;
import com.paradoxdevs.grocery.api.response.StoreReadResponse;
import com.paradoxdevs.grocery.api.response.StoreResponse;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class StoreMapper {
    public StoreResponse toResponse(Store store, Map<UUID, String> auditUsernames) {
        StoreResponse response = new StoreResponse();
        response.setId(store.getId());
        response.setName(store.getName());
        response.setCreatedBy(auditUsername(store.getCreatedBy(), auditUsernames));
        response.setCreatedDate(store.getCreatedDate());
        response.setUpdatedBy(auditUsername(store.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(store.getUpdatedDate());
        return response;
    }

    public StoreReadResponse toReadResponse(
            Store store,
            List<Price> prices,
            Map<UUID, String> auditUsernames
    ) {
        StoreReadResponse response = new StoreReadResponse();
        response.setId(store.getId());
        response.setName(store.getName());
        response.setCreatedBy(auditUsername(store.getCreatedBy(), auditUsernames));
        response.setCreatedDate(store.getCreatedDate());
        response.setUpdatedBy(auditUsername(store.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(store.getUpdatedDate());
        response.setItems(prices.stream().map(this::toItemResponse).toList());
        return response;
    }

    private String auditUsername(UUID userUuid, Map<UUID, String> auditUsernames) {
        return userUuid == null ? null : auditUsernames.get(userUuid);
    }

    private StoreItemResponse toItemResponse(Price price) {
        StoreItemResponse response = new StoreItemResponse();
        response.setId(price.getItem().getId());
        response.setName(price.getItem().getName());
        response.setBarcode(price.getItem().getBarcode());
        response.setPrice(price.getPrice());
        return response;
    }
}
