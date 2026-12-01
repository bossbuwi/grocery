package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.BasketItemResponse;
import com.paradoxdevs.grocery.api.response.BasketResponse;
import com.paradoxdevs.grocery.entity.Basket;
import com.paradoxdevs.grocery.entity.BasketItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class BasketMapper {
    public BasketResponse toResponse(Basket basket) {
        BasketResponse response = new BasketResponse();
        response.setId(basket.getId());
        response.setStoreId(basket.getStore().getId());
        response.setStoreName(basket.getStore().getName());
        response.setStatus(basket.getStatus());

        List<BasketItemResponse> items = basket.getItems().stream()
                .map(this::toItemResponse)
                .toList();
        response.setItems(items);
        response.setTotal(items.stream()
                .map(BasketItemResponse::getLineTotal)
                .reduce(new BigDecimal("0.00"), BigDecimal::add));
        return response;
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
