package ru.autokemping.shop.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.autokemping.shop.domain.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    long countByProductId(Long productId);
}
