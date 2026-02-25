/**
 * GramsPro V2.0 - Analytics Module
 * Genera métricas clave para el Dashboard SaaS.
 */

import { Storage } from './storage.js';

export const Analytics = {
    getOverviewMetrics() {
        const user = Storage.getCurrentUser();
        const sales = user.sales;
        const inventory = Object.values(user.inventory);

        const totalSold = sales.reduce((acc, s) => acc + s.totalPrice, 0);
        const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);
        const totalInvestedInStock = inventory.reduce((acc, p) => acc + (p.totalGrams * p.costWeightedAvg), 0);
        
        // Calcular producto más vendido
        const salesByProduct = {};
        sales.forEach(s => {
            salesByProduct[s.product] = (salesByProduct[s.product] || 0) + s.grams;
        });
        
        const topProduct = Object.entries(salesByProduct)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

        // Margen promedio real
        const avgMargin = sales.length > 0 
            ? sales.reduce((acc, s) => acc + parseFloat(s.realMargin), 0) / sales.length 
            : 0;

        return {
            totalRevenue: totalSold,
            totalProfit: totalProfit,
            inventoryValue: totalInvestedInStock,
            topProduct: topProduct,
            avgMargin: avgMargin.toFixed(1),
            health: totalProfit > 0 ? 'Optimal' : 'Checking'
        };
    },

    getMonthlyData() {
        const user = Storage.getCurrentUser();
        // Agrupación simplificada por fecha para reportes
        const report = {};
        user.sales.forEach(s => {
            const date = s.timestamp.split('T')[0];
            if (!report[date]) report[date] = { revenue: 0, profit: 0, items: 0 };
            report[date].revenue += s.totalPrice;
            report[date].profit += s.profit;
            report[date].items += 1;
        });
        return report;
    }
};
