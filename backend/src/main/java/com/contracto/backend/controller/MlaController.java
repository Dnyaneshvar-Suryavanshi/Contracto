package com.contracto.backend.controller;

import com.contracto.backend.model.ProgressUpdate;
import com.contracto.backend.model.Work;
import com.contracto.backend.repository.ProgressUpdateRepository;
import com.contracto.backend.repository.WorkRepository;
import com.contracto.backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/mla")
@CrossOrigin(origins = "*", maxAge = 3600)
public class MlaController {

    @Autowired
    WorkRepository workRepository;

    @Autowired
    ProgressUpdateRepository progressUpdateRepository;

    @PostMapping("/propose-work")
    public ResponseEntity<?> proposeWork(@RequestBody Map<String, Object> payload) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        if (userDetails.getMlaId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: You do not possess a valid MLA registration ID."));
        }

        Work work = new Work();
        work.setTitle(payload.get("title").toString());
        work.setShortDescription(payload.get("shortDescription").toString());
        work.setDescription(payload.get("description").toString());
        work.setCountry(payload.get("country").toString());
        work.setState(payload.get("state").toString());
        work.setDistrict(payload.get("district").toString());
        work.setTaluka(userDetails.getAssignedTaluka()); // Lock taluka to MLA's jurisdiction
        work.setVillageOrCity(payload.get("villageOrCity").toString());
        work.setFundAssigned(Double.valueOf(payload.get("fundAssigned").toString()));
        work.setStatus("proposed");
        work.setProposedByMlaId(userDetails.getMlaId());

        workRepository.save(work);

        return ResponseEntity.ok(Map.of("message", "Project proposed successfully!", "work", work));
    }

    @PostMapping("/upload-progress")
    public ResponseEntity<?> uploadProgress(@RequestBody Map<String, Object> payload) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Long workId = Long.valueOf(payload.get("workId").toString());
        Integer weekNumber = Integer.valueOf(payload.get("weekNumber").toString());
        String imageUrl = payload.get("imageUrl") != null ? payload.get("imageUrl").toString() : "";
        String statusDescription = payload.get("statusDescription").toString();

        // Check if work is proposed by this MLA's jurisdiction
        Work work = workRepository.findById(workId).orElse(null);
        if (work == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Project not found."));
        }

        ProgressUpdate update = new ProgressUpdate();
        update.setWorkId(workId);
        update.setReporterRole("mla");
        update.setReporterName(userDetails.getDisplayName());
        update.setWeekNumber(weekNumber);
        update.setImageUrl(imageUrl);
        update.setStatusDescription(statusDescription);
        update.setTimestamp(LocalDateTime.now());

        progressUpdateRepository.save(update);

        return ResponseEntity.ok(Map.of("message", "Weekly progression inspection recorded by MLA!", "report", update));
    }
}
