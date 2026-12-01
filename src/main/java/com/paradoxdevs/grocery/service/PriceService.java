package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.request.PriceRequest;
import com.paradoxdevs.grocery.api.response.PriceResponse;

import java.util.List;
public interface PriceService {
    PriceResponse create(PriceRequest request);

    PriceResponse updateById(Long id, PriceRequest request);

    PriceResponse findById(Long id);

    void deleteById(Long id);

    List<PriceResponse> findAll();
}
