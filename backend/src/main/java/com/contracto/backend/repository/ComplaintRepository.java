package com.contracto.backend.repository;

import com.contracto.backend.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByWorkId(Long workId);
    List<Complaint> findByReporterAadhaar(String reporterAadhaar);
}
