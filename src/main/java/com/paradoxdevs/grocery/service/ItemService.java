package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.request.ItemRequest;
import com.paradoxdevs.grocery.api.response.ItemReadResponse;
import com.paradoxdevs.grocery.api.response.ItemResponse;

import java.util.List;

public interface ItemService {
    ItemResponse create(ItemRequest itemRequest);

    ItemResponse updateById(Long id, ItemRequest itemRequest);

    ItemReadResponse findById(Long id);

    boolean deleteById(Long id);

    List<ItemReadResponse> findAll();
}
