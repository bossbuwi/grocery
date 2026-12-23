package com.paradoxdevs.grocery.controller;

import com.paradoxdevs.grocery.api.request.PriceRequest;
import com.paradoxdevs.grocery.api.response.PriceHistoryResponse;
import com.paradoxdevs.grocery.api.response.PriceResponse;
import com.paradoxdevs.grocery.service.PriceHistoryService;
import com.paradoxdevs.grocery.service.PriceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/prices")
public class PriceController {
    private final PriceService priceService;
    private final PriceHistoryService priceHistoryService;

    public PriceController(PriceService priceService, PriceHistoryService priceHistoryService) {
        this.priceService = priceService;
        this.priceHistoryService = priceHistoryService;
    }

    @PostMapping("/price")
    public ResponseEntity<PriceResponse> create(
            @Valid @RequestBody PriceRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(priceService.create(request));
    }

    @GetMapping({"", "/"})
    public ResponseEntity<List<PriceResponse>> findAll() {
        return ResponseEntity.ok(priceService.findAll());
    }

    @GetMapping("/history")
    public ResponseEntity<List<PriceHistoryResponse>> findHistory(
            @RequestParam Long itemId,
            @RequestParam Long storeId
    ) {
        return ResponseEntity.ok(priceHistoryService.findHistory(itemId, storeId));
    }

    @GetMapping("/price/{id}")
    public ResponseEntity<PriceResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(priceService.findById(id));
    }

    @PutMapping("/price/{id}")
    public ResponseEntity<PriceResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PriceRequest request
    ) {
        return ResponseEntity.ok(priceService.updateById(id, request));
    }

    @DeleteMapping("/price/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        priceService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
