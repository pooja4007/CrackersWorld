package com.crackersworld.service;

import com.crackersworld.dto.AuthResponse;
import com.crackersworld.dto.LoginRequest;
import com.crackersworld.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
