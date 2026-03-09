package com.crackersworld.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductRequest {
    @NotBlank(message = "Product name is required")
    private String productName;

    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    private String brand;

    // BOX pricing
    private BigDecimal pricePerBox;
    private Integer stockPerBox;
    private BigDecimal mrpPerBox;

    // PIECE pricing
    private BigDecimal pricePerPiece;
    private Integer stockPerPiece;
    private BigDecimal mrpPerPiece;

    // PACKET pricing
    private BigDecimal pricePerPacket;
    private Integer stockPerPacket;
    private BigDecimal mrpPerPacket;

    // Quantity info
    private Integer piecesPerBox;
    private Integer piecesPerPacket;

    private Boolean featured = false;
    private Boolean active = true;
}
