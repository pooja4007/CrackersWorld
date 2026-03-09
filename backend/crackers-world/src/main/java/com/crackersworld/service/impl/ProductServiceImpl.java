package com.crackersworld.service.impl;

import com.crackersworld.dto.ProductRequest;
import com.crackersworld.dto.ProductResponse;
import com.crackersworld.entity.Product;
import com.crackersworld.exception.ResourceNotFoundException;
import com.crackersworld.repository.ProductRepository;
import com.crackersworld.service.FileStorageService;
import com.crackersworld.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final FileStorageService fileStorageService;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request, MultipartFile image, List<MultipartFile> additionalImages) {
        Product product = modelMapper.map(request, Product.class);

        if (image != null && !image.isEmpty()) {
            String imageUrl = fileStorageService.storeFile(image);
            product.setImageUrl(imageUrl);
        }

        if (additionalImages != null && !additionalImages.isEmpty()) {
            List<String> additionalUrls = additionalImages.stream()
                    .filter(f -> !f.isEmpty())
                    .map(fileStorageService::storeFile)
                    .collect(Collectors.toList());
            product.setAdditionalImages(additionalUrls);
        }

        Product saved = productRepository.save(product);
        return modelMapper.map(saved, ProductResponse.class);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request, MultipartFile image, List<MultipartFile> additionalImages) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        if (request.getProductName() != null) product.setProductName(request.getProductName());
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getCategory() != null) product.setCategory(request.getCategory());
        if (request.getBrand() != null) product.setBrand(request.getBrand());

        if (request.getPricePerBox() != null) product.setPricePerBox(request.getPricePerBox());
        if (request.getStockPerBox() != null) product.setStockPerBox(request.getStockPerBox());
        if (request.getMrpPerBox() != null) product.setMrpPerBox(request.getMrpPerBox());

        if (request.getPricePerPiece() != null) product.setPricePerPiece(request.getPricePerPiece());
        if (request.getStockPerPiece() != null) product.setStockPerPiece(request.getStockPerPiece());
        if (request.getMrpPerPiece() != null) product.setMrpPerPiece(request.getMrpPerPiece());

        if (request.getPricePerPacket() != null) product.setPricePerPacket(request.getPricePerPacket());
        if (request.getStockPerPacket() != null) product.setStockPerPacket(request.getStockPerPacket());
        if (request.getMrpPerPacket() != null) product.setMrpPerPacket(request.getMrpPerPacket());

        if (request.getPiecesPerBox() != null) product.setPiecesPerBox(request.getPiecesPerBox());
        if (request.getPiecesPerPacket() != null) product.setPiecesPerPacket(request.getPiecesPerPacket());
        if (request.getFeatured() != null) product.setFeatured(request.getFeatured());
        if (request.getActive() != null) product.setActive(request.getActive());

        if (image != null && !image.isEmpty()) {
            String imageUrl = fileStorageService.storeFile(image);
            product.setImageUrl(imageUrl);
        }

        if (additionalImages != null && !additionalImages.isEmpty()) {
            List<String> additionalUrls = additionalImages.stream()
                    .filter(f -> !f.isEmpty())
                    .map(fileStorageService::storeFile)
                    .collect(Collectors.toList());
            if (product.getAdditionalImages() == null) product.setAdditionalImages(new ArrayList<>());
            product.getAdditionalImages().addAll(additionalUrls);
        }

        Product updated = productRepository.save(product);
        return modelMapper.map(updated, ProductResponse.class);
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return modelMapper.map(product, ProductResponse.class);
    }

    @Override
    public Page<ProductResponse> getAllProducts(Pageable pageable) {
        return productRepository.findByActiveTrue(pageable)
                .map(p -> modelMapper.map(p, ProductResponse.class));
    }

    @Override
    public Page<ProductResponse> getProductsByCategory(String category, Pageable pageable) {
        return productRepository.findByCategoryAndActiveTrue(category, pageable)
                .map(p -> modelMapper.map(p, ProductResponse.class));
    }

    @Override
    public Page<ProductResponse> searchProducts(String keyword, Pageable pageable) {
        return productRepository.searchProducts(keyword, pageable)
                .map(p -> modelMapper.map(p, ProductResponse.class));
    }

    @Override
    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findByFeaturedTrueAndActiveTrue().stream()
                .map(p -> modelMapper.map(p, ProductResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    public List<String> getAllCategories() {
        return productRepository.findAllCategories();
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }

    @Override
    @Transactional
    public void toggleProductStatus(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setActive(!product.isActive());
        productRepository.save(product);
    }
}
