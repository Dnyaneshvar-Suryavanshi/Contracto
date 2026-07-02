package com.contracto.backend.controller;

import com.contracto.backend.dto.LoginRequest;
import com.contracto.backend.dto.LoginResponse;
import com.contracto.backend.dto.RegisterRequest;
import com.contracto.backend.model.User;
import com.contracto.backend.repository.UserRepository;
import com.contracto.backend.security.JwtUtils;
import com.contracto.backend.security.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email is already in use!"));
        }

        if (userRepository.existsByAadhaarCard(signUpRequest.getAadhaarCard())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Aadhaar Card number is already registered!"));
        }

        // Create new user's account
        User user = new User(
                signUpRequest.getUsername(),
                signUpRequest.getEmail(),
                encoder.encode(signUpRequest.getPassword()),
                signUpRequest.getAadhaarCard()
        );

        // Pre-bootstrap default administrator check
        if (signUpRequest.getEmail().equals("admin@contracto.gov")) {
            user.setRole("admin");
        }

        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User registered successfully!"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        // Find user first to check suspension
        User userCheck = userRepository.findByEmail(loginRequest.getEmail()).orElse(null);
        if (userCheck != null && userCheck.getStatus().equals("suspended")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Your account is suspended."));
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        return ResponseEntity.ok(new LoginResponse(
                jwt,
                userDetails.getId(),
                userDetails.getDisplayName(),
                userDetails.getEmail(),
                userDetails.getRole(),
                userDetails.getStatus(),
                userDetails.getAadhaarCard(),
                userDetails.getContractorId(),
                userDetails.getMlaId(),
                userDetails.getAssignedTaluka()
        ));
    }

    @PostMapping("/request-contractor/{userId}")
    public ResponseEntity<?> requestContractor(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: User not found."));
        }

        user.setStatus("pending_contractor");
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Contractor request submitted successfully!"));
    }
}
