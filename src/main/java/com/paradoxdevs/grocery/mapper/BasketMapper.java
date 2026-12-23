package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.BasketItemResponse;
import com.paradoxdevs.grocery.api.response.BasketResponse;
import com.paradoxdevs.grocery.entity.Basket;
import com.paradoxdevs.grocery.entity.BasketItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class BasketMapper {
    public BasketResponse toResponse(Basket basket, Map<UUID, String> auditUsernames) {
        BasketResponse response = new BasketResponse();
        response.setId(basket.getId());
        response.setStoreId(basket.getStore().getId());
        response.setStoreName(basket.getStore().getName());
        response.setStatus(basket.getStatus());
        response.setCreatedBy(auditUsername(basket.getCreatedBy(), auditUsernames));
        response.setCreatedDate(basket.getCreatedDate());
        response.setUpdatedBy(auditUsername(basket.getUpdatedBy(), auditUsernames));
        response.setUpdatedDate(basket.getUpdatedDate());

        List<BasketItemResponse> items = basket.getItems().stream()
                .map(this::toItemResponse)
                .toList();
        response.setItems(items);
        response.setTotal(items.stream()
                .map(BasketItemResponse::getLineTotal)
                .reduce(new BigDecimal("0.00"), BigDecimal::add));
        return response;
    }

    private String auditUsername(UUID userUuid, Map<UUID, String> auditUsernames) {
        return userUuid == null ? null : auditUsernames.get(userUuid);
    }

    private BasketItemResponse toItemResponse(BasketItem basketItem) {
        BasketItemResponse response = new BasketItemResponse();
        response.setItemId(basketItem.getPrice().getItem().getId());
        response.setItemName(basketItem.getPrice().getItem().getName());
        response.setQuantity(basketItem.getQuantity());
        response.setUnitPrice(basketItem.getPrice().getPrice());
        response.setLineTotal(basketItem.getPrice().getPrice()
                .multiply(BigDecimal.valueOf(basketItem.getQuantity())));
        return response;
    }
}
