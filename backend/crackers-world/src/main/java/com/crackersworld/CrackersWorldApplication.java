package com.crackersworld;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class CrackersWorldApplication {
    public static void main(String[] args) {
        SpringApplication.run(CrackersWorldApplication.class, args);
    }
}

