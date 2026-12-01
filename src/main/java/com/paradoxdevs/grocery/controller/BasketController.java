package com.paradoxdevs.grocery.controller;

import com.paradoxdevs.grocery.api.request.BasketAddItemRequest;
import com.paradoxdevs.grocery.api.request.BasketAddItemsRequest;
import com.paradoxdevs.grocery.api.request.BasketCreateRequest;
import com.paradoxdevs.grocery.api.response.BasketResponse;
import com.paradoxdevs.grocery.service.BasketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/baskets")
public class BasketController {
    private final BasketService basketService;

    public BasketController(BasketService basketService) {
        this.basketService = basketService;
    }

    @GetMapping({"", "/"})
    public ResponseEntity<List<BasketResponse>> findAll() {
        return ResponseEntity.ok(basketService.findAll());
    }

    @GetMapping("/basket/{id}")
    public ResponseEntity<BasketResponse> findById(@PathVariable Long id) {
        return ResponseEntity.ok(basketService.findById(id));
    }

    @PostMapping("/basket")
    public ResponseEntity<BasketResponse> create(@Valid @RequestBody BasketCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(basketService.create(request));
    }

    @PostMapping("/basket/{id}/items")
    public ResponseEntity<BasketResponse> addItem(
            @PathVariable Long id,
            @Valid @RequestBody BasketAddItemRequest request
    ) {
        return ResponseEntity.ok(basketService.addItem(id, request));
    }

    @PostMapping("/basket/{id}/items/batch")
    public ResponseEntity<BasketResponse> addItems(
            @PathVariable Long id,
            @Valid @RequestBody BasketAddItemsRequest request
    ) {
        return ResponseEntity.ok(basketService.addItems(id, request));
    }

    @DeleteMapping("/basket/{id}/items/{itemId}")
    public ResponseEntity<BasketResponse> removeItem(
            @PathVariable Long id,
            @PathVariable Long itemId
    ) {
        return ResponseEntity.ok(basketService.removeItem(id, itemId));
    }

    @PostMapping("/basket/{id}/close")
    public ResponseEntity<BasketResponse> close(@PathVariable Long id) {
        return ResponseEntity.ok(basketService.close(id));
    }
}
