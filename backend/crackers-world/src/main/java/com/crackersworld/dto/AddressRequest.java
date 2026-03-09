package com.crackersworld.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class AddressRequest {
    @NotBlank private String fullName;
    @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$") private String phone;
    @NotBlank private String addressLine1;
    private String addressLine2;
    private String landmark;
    @NotBlank private String city;
    @NotBlank private String state;
    @NotBlank @Pattern(regexp = "^\\d{6}$", message = "Invalid pincode") private String pincode;
    private String country = "India";
    private String addressType = "HOME";
    private boolean isDefault = false;
}
