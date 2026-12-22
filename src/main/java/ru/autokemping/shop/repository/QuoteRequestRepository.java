package ru.autokemping.shop.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.autokemping.shop.domain.QuoteRequest;
import ru.autokemping.shop.domain.QuoteStatus;

import java.util.List;

public interface QuoteRequestRepository extends JpaRepository<QuoteRequest, Long> {

    Page<QuoteRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<QuoteRequest> findByStatusOrderByCreatedAtDesc(QuoteStatus status, Pageable pageable);

    long countByStatus(QuoteStatus status);

    List<QuoteRequest> findTop5ByOrderByCreatedAtDesc();
}
