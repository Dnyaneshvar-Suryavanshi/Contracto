package com.contracto.backend.repository;

import com.contracto.backend.model.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByWorkId(Long workId);
    Boolean existsByWorkIdAndContractorId(Long workId, String contractorId);
}
