package com.crackersworld.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProductResponse {
    private Long id;
    private String productName;
    private String description;
    private String imageUrl;
    private List<String> additionalImages;
    private String category;
    private String brand;

    private BigDecimal pricePerBox;
    private Integer stockPerBox;
    private BigDecimal mrpPerBox;

    private BigDecimal pricePerPiece;
    private Integer stockPerPiece;
    private BigDecimal mrpPerPiece;

    private BigDecimal pricePerPacket;
    private Integer stockPerPacket;
    private BigDecimal mrpPerPacket;

    private Integer piecesPerBox;
    private Integer piecesPerPacket;

    private boolean active;
    private boolean featured;
    private Double averageRating;
    private Integer reviewCount;
    private LocalDateTime createdAt;
}
