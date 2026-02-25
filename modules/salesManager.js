/**
 * GramsPro V2.0 - Sales Manager
 * Gestiona el registro de ventas y validaciones de negocio.
 */

import { Storage } from './storage.js';
import { InventoryManager } from './inventoryManager.js';

export const SalesManager = {
    recordSale(productName, grams, saleData) {
        const user = Storage.getCurrentUser();
        
        // Crear registro de venta pro
        const saleRecord = {
            id: `sale-${Date.now()}`,
            timestamp: new Date().toISOString(),
            product: productName,
            grams: grams,
            baseCost: saleData.baseCost,
            totalPrice: saleData.finalPrice,
            profit: saleData.profit,
            margin: saleData.marginApplied,
            realMargin: saleData.realMargin
        };

        // Actualizar stock
        InventoryManager.deductStock(productName, grams, user.config.valuationMethod);

        // Guardar venta
        user.sales.unshift(saleRecord);
        Storage.updateCurrentUser(user);

        return saleRecord;
    }
};
