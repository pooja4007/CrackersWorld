package com.crackersworld.dto;

import lombok.Data;

@Data
public class AddressResponse {
    private Long id;
    private String fullName;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String landmark;
    private String city;
    private String state;
    private String pincode;
    private String country;
    private String addressType;
    private boolean isDefault;
}
