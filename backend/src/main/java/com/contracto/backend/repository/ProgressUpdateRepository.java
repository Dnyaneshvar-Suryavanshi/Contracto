package com.contracto.backend.repository;

import com.contracto.backend.model.ProgressUpdate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProgressUpdateRepository extends JpaRepository<ProgressUpdate, Long> {
    List<ProgressUpdate> findByWorkId(Long workId);
    List<ProgressUpdate> findByWorkIdOrderByWeekNumberAsc(Long workId);
}
