package com.contracto.backend.repository;

import com.contracto.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByContractorId(String contractorId);
    Optional<User> findByMlaId(String mlaId);
    Optional<User> findByRoleAndAssignedTalukaAndStatus(String role, String taluka, String status);
    
    Boolean existsByEmail(String email);
    Boolean existsByAadhaarCard(String aadhaarCard);
}
