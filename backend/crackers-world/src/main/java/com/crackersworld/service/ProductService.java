package com.crackersworld.service;

import com.crackersworld.dto.ProductRequest;
import com.crackersworld.dto.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ProductService {
    ProductResponse createProduct(ProductRequest request, MultipartFile image, List<MultipartFile> additionalImages);
    ProductResponse updateProduct(Long id, ProductRequest request, MultipartFile image, List<MultipartFile> additionalImages);
    ProductResponse getProductById(Long id);
    Page<ProductResponse> getAllProducts(Pageable pageable);
    Page<ProductResponse> getProductsByCategory(String category, Pageable pageable);
    Page<ProductResponse> searchProducts(String keyword, Pageable pageable);
    List<ProductResponse> getFeaturedProducts();
    List<String> getAllCategories();
    void deleteProduct(Long id);
    void toggleProductStatus(Long id);
}
