/**
 * GramsPro V2.0 - Pricing Engine
 * Calcula precios con márgenes inteligentes y redondeo psicológico.
 */

export const PricingEngine = {
    // Niveles de margen sugeridos por economía de escala
    TIERS: [
        { limit: 100, margin: 55 },   // 80g
        { limit: 200, margin: 50 },   // 120g
        { limit: 400, margin: 45 },   // 250g
        { limit: 800, margin: 40 },   // 500g
        { limit: Infinity, margin: 35 } // 1000g+
    ],

    getTierMargin(grams) {
        return this.TIERS.find(t => grams <= t.limit).margin;
    },

    calculatePrice(grams, costPerGram, customMargin = null) {
        const baseCost = grams * costPerGram;
        const marginPercent = customMargin !== null ? customMargin : this.getTierMargin(grams);
        
        let finalPrice = baseCost * (1 + (marginPercent / 100));
        
        // Redondeo psicológico (múltiplos de 5 o 10)
        finalPrice = this.psychologicalRounding(finalPrice);
        
        const profit = finalPrice - baseCost;
        const realMargin = (profit / finalPrice) * 100;

        return {
            baseCost,
            finalPrice,
            profit,
            marginApplied: marginPercent,
            realMargin: realMargin.toFixed(1),
            isCompetitive: realMargin < 45 // Indicador visual
        };
    },

    psychologicalRounding(price) {
        if (price < 100) return Math.round(price / 5) * 5;
        return Math.round(price / 10) * 10;
    }
};
