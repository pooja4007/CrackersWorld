package com.crackersworld.dto;

import com.crackersworld.enums.Role;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserSummaryResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private boolean enabled;
    private LocalDateTime createdAt;
}
