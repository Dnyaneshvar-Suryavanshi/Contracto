package com.contracto.backend.controller;

import com.contracto.backend.model.*;
import com.contracto.backend.repository.*;
import com.contracto.backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PublicExplorerController {

    @Autowired
    WorkRepository workRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    BidRepository bidRepository;

    @Autowired
    ProgressUpdateRepository progressUpdateRepository;

    @Autowired
    ExpenseRepository expenseRepository;

    @Autowired
    ComplaintRepository complaintRepository;

    @GetMapping("/works")
    public ResponseEntity<List<Work>> getWorksByLocation(
            @RequestParam String country,
            @RequestParam String state,
            @RequestParam String district,
            @RequestParam String taluka,
            @RequestParam(required = false) String villageOrCity) {
        
        List<Work> result;
        if (villageOrCity != null && !villageOrCity.isEmpty() && !villageOrCity.equals("All Areas")) {
            result = workRepository.findByCountryAndStateAndDistrictAndTalukaAndVillageOrCity(
                    country, state, district, taluka, villageOrCity);
        } else {
            result = workRepository.findByCountryAndStateAndDistrictAndTaluka(
                    country, state, district, taluka);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/mla-by-taluka/{taluka}")
    public ResponseEntity<?> getMlaByTaluka(@PathVariable String taluka) {
        User mla = userRepository.findByRoleAndAssignedTalukaAndStatus("mla", taluka, "active").orElse(null);
        if (mla == null) {
            return ResponseEntity.ok(Map.of("message", "No active MLA assigned to this Taluka."));
        }
        return ResponseEntity.ok(mla);
    }

    @GetMapping("/bids/{workId}")
    public ResponseEntity<List<Bid>> getBidsForWork(@PathVariable Long workId) {
        return ResponseEntity.ok(bidRepository.findByWorkId(workId));
    }

    @GetMapping("/progress/{workId}")
    public ResponseEntity<List<ProgressUpdate>> getProgressForWork(@PathVariable Long workId) {
        return ResponseEntity.ok(progressUpdateRepository.findByWorkIdOrderByWeekNumberAsc(workId));
    }

    @GetMapping("/expenses/{workId}")
    public ResponseEntity<List<Expense>> getExpensesForWork(@PathVariable Long workId) {
        return ResponseEntity.ok(expenseRepository.findByWorkId(workId));
    }

    @GetMapping("/complaints/{workId}")
    public ResponseEntity<List<Complaint>> getComplaintsForWork(@PathVariable Long workId) {
        return ResponseEntity.ok(complaintRepository.findByWorkId(workId));
    }

    @PostMapping("/complaint")
    public ResponseEntity<?> fileComplaint(@RequestBody Map<String, Object> payload) {
        // Fetch logged in user security principal to auto-fill authenticated Aadhaar info
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principal instanceof UserDetailsImpl userDetails)) {
            return ResponseEntity.status(401).body(Map.of("message", "Error: You must be logged in to file a complaint."));
        }

        Long workId = Long.valueOf(payload.get("workId").toString());
        String title = payload.get("title").toString();
        String description = payload.get("description").toString();

        Complaint complaint = new Complaint();
        complaint.setWorkId(workId);
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setReporterAadhaar(userDetails.getAadhaarCard());
        complaint.setReporterName(userDetails.getDisplayName());
        complaint.setStatus("pending");
        complaint.setTimestamp(LocalDateTime.now());

        complaintRepository.save(complaint);

        return ResponseEntity.ok(Map.of("message", "Complaint logged successfully!", "complaint", complaint));
    }
}
