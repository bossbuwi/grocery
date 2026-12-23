package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.ItemReadResponse;
import com.paradoxdevs.grocery.api.response.ItemResponse;
import com.paradoxdevs.grocery.api.response.ItemStoreResponse;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class ItemMapper {
    public ItemResponse toResponse(Item item, Map<UUID, String> auditUsernames) {
        ItemResponse response = new ItemResponse();
        response.setId(item.getId());
        response.setName(item.getName());
        response.setBarcode(item.getBarcode());
        response.setCreatedBy(auditUsername(item.getCreatedBy(), auditUsernames));
        response.setCreatedDate(item.getCreatedDate());
        response.setUpdatedBy(auditUsername(item.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(item.getUpdatedDate());
        return response;
    }

    public ItemReadResponse toReadResponse(
            Item item,
            List<Price> prices,
            Map<UUID, String> auditUsernames
    ) {
        ItemReadResponse response = new ItemReadResponse();
        response.setId(item.getId());
        response.setName(item.getName());
        response.setBarcode(item.getBarcode());
        response.setCreatedBy(auditUsername(item.getCreatedBy(), auditUsernames));
        response.setCreatedDate(item.getCreatedDate());
        response.setUpdatedBy(auditUsername(item.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(item.getUpdatedDate());
        response.setStores(prices.stream().map(this::toStoreResponse).toList());
        return response;
    }

    private String auditUsername(UUID userUuid, Map<UUID, String> auditUsernames) {
        return userUuid == null ? null : auditUsernames.get(userUuid);
    }

    private ItemStoreResponse toStoreResponse(Price price) {
        ItemStoreResponse response = new ItemStoreResponse();
        response.setId(price.getStore().getId());
        response.setName(price.getStore().getName());
        response.setPrice(price.getPrice());
        return response;
    }
}
