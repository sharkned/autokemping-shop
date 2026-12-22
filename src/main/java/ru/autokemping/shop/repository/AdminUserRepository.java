package ru.autokemping.shop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.autokemping.shop.domain.AdminUser;

import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {

    Optional<AdminUser> findByUsername(String username);

    boolean existsByUsername(String username);
}
