package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.PriceResponse;
import com.paradoxdevs.grocery.dto.PriceDto;
import com.paradoxdevs.grocery.entity.Price;
import org.springframework.stereotype.Component;

@Component
public class PriceMapper {
    public PriceDto toDto(Price price) {
        PriceDto dto = new PriceDto();
        dto.setId(price.getId());
        dto.setItemId(price.getItem().getId());
        dto.setStoreId(price.getStore().getId());
        dto.setPrice(price.getPrice());
        return dto;
    }

    public PriceResponse toResponse(PriceDto dto) {
        PriceResponse response = new PriceResponse();
        response.setId(dto.getId());
        response.setItemId(dto.getItemId());
        response.setStoreId(dto.getStoreId());
        response.setPrice(dto.getPrice());
        return response;
    }
}
