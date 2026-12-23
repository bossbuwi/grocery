package com.paradoxdevs.grocery.repository;

import com.paradoxdevs.grocery.entity.PriceHistoryEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PriceHistoryRepository extends JpaRepository<PriceHistoryEntry, Long> {
    @Query("""
            select history
            from PriceHistoryEntry history
            where (history.oldItemId = :itemId and history.oldStoreId = :storeId)
               or (history.newItemId = :itemId and history.newStoreId = :storeId)
            order by history.changedDate, history.id
            """)
    List<PriceHistoryEntry> findAllByItemIdAndStoreId(
            @Param("itemId") Long itemId,
            @Param("storeId") Long storeId
    );
}
