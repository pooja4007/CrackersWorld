package com.crackersworld.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class AdminDashboardResponse {
    private long totalUsers;
    private long totalProducts;
    private long totalOrders;
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private long confirmedOrders;
    private long shippedOrders;
    private long deliveredOrders;
    private long ordersToday;
    private BigDecimal revenueToday;
    private BigDecimal revenueThisMonth;
}
