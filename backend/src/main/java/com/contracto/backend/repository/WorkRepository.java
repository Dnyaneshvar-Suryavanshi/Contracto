package com.contracto.backend.repository;

import com.contracto.backend.model.Work;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkRepository extends JpaRepository<Work, Long> {
    List<Work> findByCountryAndStateAndDistrictAndTaluka(String country, String state, String district, String taluka);
    List<Work> findByCountryAndStateAndDistrictAndTalukaAndVillageOrCity(String country, String state, String district, String taluka, String villageOrCity);
    List<Work> findByProposedByMlaId(String mlaId);
    List<Work> findByAssignedContractorId(String contractorId);
}
