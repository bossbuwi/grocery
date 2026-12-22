package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.entity.AppUser;
import com.paradoxdevs.grocery.repository.AppUserRepository;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
public class AuditUsernameResolver {
    private final AppUserRepository appUserRepository;

    public AuditUsernameResolver(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public Map<UUID, String> findUsernames(Collection<UUID> userUuids) {
        Set<UUID> uniqueUserUuids = userUuids.stream()
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (uniqueUserUuids.isEmpty()) {
            return Map.of();
        }

        return appUserRepository.findAllByUuidIn(uniqueUserUuids).stream()
                .collect(Collectors.toMap(AppUser::getUuid, AppUser::getUsername));
    }
}
