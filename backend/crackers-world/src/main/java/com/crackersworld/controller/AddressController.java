package com.crackersworld.controller;

import com.crackersworld.dto.AddressRequest;
import com.crackersworld.dto.AddressResponse;
import com.crackersworld.dto.ApiResponse;
import com.crackersworld.entity.Address;
import com.crackersworld.entity.User;
import com.crackersworld.exception.ResourceNotFoundException;
import com.crackersworld.repository.AddressRepository;
import com.crackersworld.repository.UserRepository;
import com.crackersworld.security.UserDetailsImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        List<AddressResponse> addresses = addressRepository
                .findByUserIdOrderByIsDefaultDesc(userDetails.getId())
                .stream()
                .map(a -> modelMapper.map(a, AddressResponse.class))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(addresses));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<AddressResponse>> addAddress(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody AddressRequest request) {

        User user = userRepository.findById(userDetails.getId()).orElseThrow();

        // If this is set as default, clear previous defaults
        if (request.isDefault()) {
            addressRepository.findByUserIdOrderByIsDefaultDesc(userDetails.getId())
                    .forEach(a -> { a.setDefault(false); addressRepository.save(a); });
        }

        Address address = modelMapper.map(request, Address.class);
        address.setUser(user);
        Address saved = addressRepository.save(address);

        return ResponseEntity.ok(ApiResponse.success(modelMapper.map(saved, AddressResponse.class), "Address added"));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request) {

        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        }

        if (request.isDefault()) {
            addressRepository.findByUserIdOrderByIsDefaultDesc(userDetails.getId())
                    .forEach(a -> { a.setDefault(false); addressRepository.save(a); });
        }

        modelMapper.map(request, address);
        Address updated = addressRepository.save(address);
        return ResponseEntity.ok(ApiResponse.success(modelMapper.map(updated, AddressResponse.class)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {

        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        }

        addressRepository.delete(address);
        return ResponseEntity.ok(ApiResponse.success(null, "Address deleted"));
    }

    @PatchMapping("/{id}/set-default")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> setDefault(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long id) {

        addressRepository.findByUserIdOrderByIsDefaultDesc(userDetails.getId())
                .forEach(a -> { a.setDefault(false); addressRepository.save(a); });

        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        address.setDefault(true);
        addressRepository.save(address);

        return ResponseEntity.ok(ApiResponse.success(null, "Default address updated"));
    }
}
