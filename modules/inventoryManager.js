/**
 * GramsPro V2.0 - Inventory Manager
 * Control de stock por lotes y alertas de rotación.
 */

import { Storage } from './storage.js';

export const InventoryManager = {
    addPurchase(productName, grams, totalPrice) {
        const user = Storage.getCurrentUser();
        const costPerGram = totalPrice / grams;
        
        if (!user.inventory[productName]) {
            user.inventory[productName] = {
                name: productName,
                totalGrams: 0,
                costWeightedAvg: 0,
                batches: [],
                status: 'In Stock'
            };
        }

        const product = user.inventory[productName];
        
        // Crear Lote
        const batch = {
            id: `lot-${Date.now()}`,
            grams: grams,
            costPerGram: costPerGram,
            date: new Date().toISOString()
        };
        
        product.batches.push(batch);
        
        // Recalcular Total y Costo Promedio Ponderado
        const oldTotal = product.totalGrams;
        const oldAvg = product.costWeightedAvg;
        
        product.totalGrams += grams;
        product.costWeightedAvg = ((oldTotal * oldAvg) + (grams * costPerGram)) / product.totalGrams;

        Storage.updateCurrentUser(user);
        return product;
    },

    deductStock(productName, gramsToSell, method = 'weighted_average') {
        const user = Storage.getCurrentUser();
        const product = user.inventory[productName];

        if (method === 'fifo') {
            // Lógica FIFO (First In, First Out)
            let remaining = gramsToSell;
            while (remaining > 0 && product.batches.length > 0) {
                const batch = product.batches[0];
                if (batch.grams <= remaining) {
                    remaining -= batch.grams;
                    product.batches.shift();
                } else {
                    batch.grams -= remaining;
                    remaining = 0;
                }
            }
        }

        product.totalGrams -= gramsToSell;
        
        // Si el stock es bajo, actualizar status para alertas
        if (product.totalGrams < (user.config.lowStockAlert || 500)) {
            product.status = 'Low Stock';
        }

        Storage.updateCurrentUser(user);
    },

    getRotationMetrics(productName, sales) {
        // Simulación básica de rotación basada en historial de ventas
        const productSales = sales.filter(s => s.product === productName);
        if (productSales.length === 0) return { avgPerDay: 0, daysLeft: Infinity };

        // Calcular días entre primera y última venta (mínimo 1 día para evitar div por cero)
        const totalSold = productSales.reduce((acc, s) => acc + s.grams, 0);
        const avgPerDay = totalSold / 7; // Promedio semanal simplificado
        
        const user = Storage.getCurrentUser();
        const product = user.inventory[productName];
        const daysLeft = avgPerDay > 0 ? (product.totalGrams / avgPerDay) : Infinity;

        return {
            avgPerDay: avgPerDay.toFixed(1),
            daysLeft: Math.round(daysLeft),
            isFastMover: avgPerDay > 500 // Más de 500g día
        };
    }
};
