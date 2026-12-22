package com.paradoxdevs.grocery.repository;

import com.paradoxdevs.grocery.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);

    List<AppUser> findAllByUuidIn(Collection<UUID> uuids);

    boolean existsByUsername(String username);
}
