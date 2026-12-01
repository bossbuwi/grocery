package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.ItemReadResponse;
import com.paradoxdevs.grocery.api.response.ItemResponse;
import com.paradoxdevs.grocery.api.response.ItemStoreResponse;
import com.paradoxdevs.grocery.dto.ItemDto;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ItemMapper {
    public ItemDto toDto(Item item) {
        ItemDto dto = new ItemDto();
        dto.setId(item.getId());
        dto.setName(item.getName());
        dto.setBarcode(item.getBarcode());
        return dto;
    }

    public ItemResponse toResponse(ItemDto dto) {
        ItemResponse response = new ItemResponse();
        response.setId(dto.getId());
        response.setName(dto.getName());
        response.setBarcode(dto.getBarcode());
        return response;
    }

    public ItemReadResponse toReadResponse(Item item, List<Price> prices) {
        ItemReadResponse response = new ItemReadResponse();
        response.setId(item.getId());
        response.setName(item.getName());
        response.setBarcode(item.getBarcode());
        response.setStores(prices.stream().map(this::toStoreResponse).toList());
        return response;
    }

    private ItemStoreResponse toStoreResponse(Price price) {
        ItemStoreResponse response = new ItemStoreResponse();
        response.setId(price.getStore().getId());
        response.setName(price.getStore().getName());
        response.setPrice(price.getPrice());
        return response;
    }
}
