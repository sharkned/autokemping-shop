package ru.autokemping.shop.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.autokemping.shop.domain.CustomerOrder;
import ru.autokemping.shop.domain.OrderStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {

    @EntityGraph(attributePaths = "items")
    Optional<CustomerOrder> findByOrderNumber(String orderNumber);

    @EntityGraph(attributePaths = "items")
    @Query("select o from CustomerOrder o where o.id = :id")
    Optional<CustomerOrder> findWithItems(@Param("id") Long id);

    Page<CustomerOrder> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<CustomerOrder> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);

    @EntityGraph(attributePaths = "items")
    @Query("select o from CustomerOrder o where o.id in :ids")
    List<CustomerOrder> findAllWithItemsByIdIn(@Param("ids") List<Long> ids);

    long countByStatus(OrderStatus status);

    List<CustomerOrder> findTop6ByOrderByCreatedAtDesc();

    @Query("select coalesce(sum(o.total), 0) from CustomerOrder o where o.status <> ru.autokemping.shop.domain.OrderStatus.CANCELLED")
    BigDecimal sumRevenue();
}
