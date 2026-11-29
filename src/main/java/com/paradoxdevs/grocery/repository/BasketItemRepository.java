package com.paradoxdevs.grocery.repository;

import com.paradoxdevs.grocery.entity.BasketItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BasketItemRepository extends JpaRepository<BasketItem, Long> {
    Optional<BasketItem> findByBasketIdAndPriceItemId(Long basketId, Long itemId);

    long countByPriceId(Long priceId);

    long countByPriceItemId(Long itemId);
}
