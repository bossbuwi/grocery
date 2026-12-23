package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.response.PriceHistoryResponse;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.PriceHistoryEntry;
import com.paradoxdevs.grocery.entity.PriceHistoryEventType;
import com.paradoxdevs.grocery.mapper.PriceHistoryMapper;
import com.paradoxdevs.grocery.repository.PriceHistoryRepository;
import org.springframework.data.domain.AuditorAware;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PriceHistoryService {
    private final PriceHistoryRepository priceHistoryRepository;
    private final AuditUsernameResolver auditUsernameResolver;
    private final AuditorAware<UUID> auditorAware;
    private final PriceHistoryMapper priceHistoryMapper;

    public PriceHistoryService(
            PriceHistoryRepository priceHistoryRepository,
            AuditUsernameResolver auditUsernameResolver,
            AuditorAware<UUID> auditorAware,
            PriceHistoryMapper priceHistoryMapper
    ) {
        this.priceHistoryRepository = priceHistoryRepository;
        this.auditUsernameResolver = auditUsernameResolver;
        this.auditorAware = auditorAware;
        this.priceHistoryMapper = priceHistoryMapper;
    }

    @Transactional
    public void recordCreated(Price price) {
        saveEntry(
                price,
                PriceHistoryEventType.CREATED,
                null,
                null,
                null,
                price.getItem().getId(),
                price.getStore().getId(),
                price.getPrice()
        );
    }

    @Transactional
    public void recordUpdated(
            Price price,
            Long oldItemId,
            Long oldStoreId,
            BigDecimal oldPrice
    ) {
        saveEntry(
                price,
                PriceHistoryEventType.UPDATED,
                oldItemId,
                oldStoreId,
                oldPrice,
                price.getItem().getId(),
                price.getStore().getId(),
                price.getPrice()
        );
    }

    @Transactional
    public void recordDeleted(Price price) {
        saveEntry(
                price,
                PriceHistoryEventType.DELETED,
                price.getItem().getId(),
                price.getStore().getId(),
                price.getPrice(),
                null,
                null,
                null
        );
    }

    @Transactional
    public void recordDeleted(List<Price> prices) {
        prices.forEach(this::recordDeleted);
    }

    @Transactional(readOnly = true)
    public List<PriceHistoryResponse> findHistory(Long itemId, Long storeId) {
        List<PriceHistoryEntry> entries =
                priceHistoryRepository.findAllByItemIdAndStoreId(itemId, storeId);
        Map<UUID, String> usernames = auditUsernameResolver.findUsernames(
                entries.stream().map(PriceHistoryEntry::getChangedBy).toList()
        );
        return entries.stream()
                .map(entry -> priceHistoryMapper.toResponse(entry, usernames))
                .toList();
    }

    private void saveEntry(
            Price price,
            PriceHistoryEventType eventType,
            Long oldItemId,
            Long oldStoreId,
            BigDecimal oldPrice,
            Long newItemId,
            Long newStoreId,
            BigDecimal newPrice
    ) {
        PriceHistoryEntry entry = new PriceHistoryEntry();
        entry.setPriceId(price.getId());
        entry.setEventType(eventType);
        entry.setOldItemId(oldItemId);
        entry.setOldStoreId(oldStoreId);
        entry.setOldPrice(oldPrice);
        entry.setNewItemId(newItemId);
        entry.setNewStoreId(newStoreId);
        entry.setNewPrice(newPrice);
        entry.setChangedBy(auditorAware.getCurrentAuditor().orElse(null));
        entry.setChangedDate(Instant.now());
        priceHistoryRepository.save(entry);
    }
}
