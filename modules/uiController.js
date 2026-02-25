/**
 * GramsPro V2.0 - UI Controller
 * Orquestador de vistas y manipulación del DOM.
 */

import { Storage } from './storage.js';
import { Analytics } from './analytics.js';
import { PricingEngine } from './pricingEngine.js';
import { InventoryManager } from './inventoryManager.js';
import { SalesManager } from './salesManager.js';

export const UIController = {
    currentView: 'dashboard',

    init() {
        this.setupEventListeners();
        this.renderView('dashboard');
    },

    setupEventListeners() {
        // Navegación Sidebar
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
        });
    },

    switchView(view) {
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.nav-item[data-view="${view}"]`).classList.add('active');
        
        this.currentView = view;
        this.renderView(view);
        
        // Actualizar Títulos
        const titles = {
            dashboard: { t: 'Dashboard', s: 'Resumen general del negocio' },
            inventory: { t: 'Inventario Pro', s: 'Gestión de stock y lotes' },
            sales: { t: 'Punto de Venta', s: 'Nueva transacción inteligente' },
            reports: { t: 'Reportes y Analítica', s: 'Rendimiento financiero' },
            settings: { t: 'Configuración', s: 'Ajustes del sistema SaaS' }
        };
        document.getElementById('currentViewTitle').textContent = titles[view].t;
        document.getElementById('currentViewSubtitle').textContent = titles[view].s;
    },

    renderView(view) {
        const container = document.getElementById('viewContainer');
        const user = Storage.getCurrentUser();

        switch(view) {
            case 'dashboard':
                this.renderDashboard(container, user);
                break;
            case 'inventory':
                this.renderInventory(container, user);
                break;
            case 'sales':
                this.renderSales(container, user);
                break;
            case 'reports':
                this.renderReports(container, user);
                break;
        }
    },

    renderDashboard(container, user) {
        const metrics = Analytics.getOverviewMetrics();
        container.innerHTML = `
            <div class="metric-grid">
                <div class="card metric-card">
                    <div class="label">Ingresos Totales</div>
                    <div class="value">$${metrics.totalRevenue.toFixed(2)}</div>
                    <div class="trend up">↑ 12% vs mes anterior</div>
                </div>
                <div class="card metric-card">
                    <div class="label">Ganancia Neta</div>
                    <div class="value">$${metrics.totalProfit.toFixed(2)}</div>
                    <div class="trend up">↑ Real: ${metrics.avgMargin}%</div>
                </div>
                <div class="card metric-card">
                    <div class="label">Valor en Stock</div>
                    <div class="value">$${metrics.inventoryValue.toFixed(2)}</div>
                </div>
                <div class="card metric-card">
                    <div class="label">Producto Estrella</div>
                    <div class="value">${metrics.topProduct}</div>
                </div>
            </div>

            <div class="card">
                <h3 style="margin-bottom:1.5rem">Actividad Reciente</h3>
                <div class="table-card">
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Producto</th>
                                <th>Gramos</th>
                                <th>Monto</th>
                                <th>Utilidad</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${user.sales.slice(0, 5).map(s => `
                                <tr>
                                    <td>${new Date(s.timestamp).toLocaleDateString()}</td>
                                    <td>${s.product}</td>
                                    <td>${s.grams}g</td>
                                    <td>$${s.totalPrice.toFixed(2)}</td>
                                    <td style="color:var(--success)">$${s.profit.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    renderInventory(container, user) {
        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem">
                <h3 style="margin-bottom:1rem">Registrar Nuevo Lote</h3>
                <form id="purchaseForm" style="display:grid; grid-template-columns: 2fr 1fr 1fr auto; gap:1rem; align-items:end">
                    <div class="form-group">
                        <label>Producto</label>
                        <input type="text" id="pName" placeholder="Nombre" required>
                    </div>
                    <div class="form-group">
                        <label>Gramos</label>
                        <input type="number" id="pGrams" placeholder="0" required>
                    </div>
                    <div class="form-group">
                        <label>Costo Total ($)</label>
                        <input type="number" id="pPrice" step="0.01" placeholder="0.00" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Añadir Stock</button>
                </form>
            </div>

            <div class="card">
                <h3 style="margin-bottom:1.5rem">Inventario Detallado</h3>
                <div class="table-card">
                    <table>
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Stock Total</th>
                                <th>Costo Prom.</th>
                                <th>Estado</th>
                                <th>Rotación (días)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.values(user.inventory).map(p => {
                                const rot = InventoryManager.getRotationMetrics(p.name, user.sales);
                                return `
                                    <tr>
                                        <td><strong>${p.name}</strong></td>
                                        <td>${p.totalGrams.toFixed(0)}g</td>
                                        <td>$${p.costWeightedAvg.toFixed(4)}</td>
                                        <td>
                                            <span class="plan-badge" style="background:${p.totalGrams < 500 ? '#fee2e2' : '#ecfdf5'}; color:${p.totalGrams < 500 ? '#ef4444' : '#10b981'}">
                                                ${p.totalGrams < 500 ? 'Low Stock' : 'Optimal'}
                                            </span>
                                        </td>
                                        <td>~${rot.daysLeft === Infinity ? 'N/A' : rot.daysLeft + ' días'}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('purchaseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('pName').value;
            const grams = parseFloat(document.getElementById('pGrams').value);
            const price = parseFloat(document.getElementById('pPrice').value);
            
            InventoryManager.addPurchase(name, grams, price);
            this.showToast('Lote registrado correctamente');
            this.renderView('inventory');
        });
    },

    renderSales(container, user) {
        const products = Object.values(user.inventory).filter(p => p.totalGrams > 0);
        
        container.innerHTML = `
            <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap: 2rem">
                <div class="card">
                    <h3 style="margin-bottom:1.5rem">Calculadora de Venta</h3>
                    <form id="saleForm">
                        <div class="form-group">
                            <label>Producto</label>
                            <select id="sProduct" required>
                                <option value="">Seleccione...</option>
                                ${products.map(p => `<option value="${p.name}">${p.name} (${p.totalGrams.toFixed(0)}g)</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group" style="margin-top:1rem">
                            <label>Cantidad (Gramos)</label>
                            <div style="display:flex; gap:0.5rem; margin-bottom:1rem">
                                ${[80, 120, 250, 500, 1000].map(g => `<button type="button" class="btn btn-outline quick-gram" data-g="${g}">${g}g</button>`).join('')}
                            </div>
                            <input type="number" id="sGrams" placeholder="Cantidad personalizada" required>
                        </div>
                        <div id="pricingPreview" class="hidden" style="margin-top:2rem; padding:1.5rem; background:var(--bg-main); border-radius:12px; border: 1px dashed var(--border)">
                            <!-- Dynamic Pricing -->
                        </div>
                        <button type="submit" id="confirmSale" class="btn btn-primary w-full" style="margin-top:1.5rem" disabled>Confirmar Venta</button>
                    </form>
                </div>

                <div class="card">
                    <h3>Tips del Motor de Precios</h3>
                    <ul style="margin-top:1rem; color:var(--text-muted); padding-left:1.2rem; line-height:1.8">
                        <li>El margen se reduce automáticamente al aumentar la cantidad (Economía de escala).</li>
                        <li>Los precios se redondean a múltiplos de 5 o 10 para facilitar el cambio.</li>
                        <li>Verifica el indicador de "Precio Competitivo" para maximizar rotación.</li>
                    </ul>
                </div>
            </div>
        `;

        const sProduct = document.getElementById('sProduct');
        const sGrams = document.getElementById('sGrams');
        const preview = document.getElementById('pricingPreview');
        const confirmBtn = document.getElementById('confirmSale');

        const updatePreview = () => {
            const prodName = sProduct.value;
            const grams = parseFloat(sGrams.value);

            if (prodName && grams > 0) {
                const product = user.inventory[prodName];
                const pricing = PricingEngine.calculatePrice(grams, product.costWeightedAvg);
                
                preview.innerHTML = `
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem">
                        <span>Costo Base:</span> <strong>$${pricing.baseCost.toFixed(2)}</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem">
                        <span>Margen Aplicado:</span> <strong style="color:var(--primary)">${pricing.marginApplied}%</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; border-top:1px solid var(--border); padding-top:1rem; margin-top:1rem">
                        <span style="font-weight:700">PRECIO FINAL:</span> <strong style="font-size:1.25rem">$${pricing.finalPrice.toFixed(2)}</strong>
                    </div>
                    <div style="text-align:right; font-size:0.8rem; color:var(--success); font-weight:600; margin-top:0.5rem">
                        Utilidad estimada: $${pricing.profit.toFixed(2)}
                    </div>
                `;
                preview.classList.remove('hidden');
                
                if (grams > product.totalGrams) {
                    confirmBtn.disabled = true;
                    confirmBtn.textContent = 'Stock insuficiente';
                } else {
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = 'Confirmar Venta';
                }
            } else {
                preview.classList.add('hidden');
                confirmBtn.disabled = true;
            }
        };

        sProduct.addEventListener('change', updatePreview);
        sGrams.addEventListener('input', updatePreview);
        document.querySelectorAll('.quick-gram').forEach(b => {
            b.addEventListener('click', () => {
                sGrams.value = b.dataset.g;
                updatePreview();
            });
        });

        document.getElementById('saleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const prodName = sProduct.value;
            const grams = parseFloat(sGrams.value);
            const product = user.inventory[prodName];
            const pricing = PricingEngine.calculatePrice(grams, product.costWeightedAvg);

            SalesManager.recordSale(prodName, grams, pricing);
            this.showToast('Venta procesada con éxito');
            this.renderView('sales');
        });
    },

    renderReports(container, user) {
        const monthly = Analytics.getMonthlyData();
        container.innerHTML = `
            <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem">
                    <h3>Reporte de Ventas por Fecha</h3>
                    <button class="btn btn-outline" id="exportCSV">Exportar CSV</button>
                </div>
                <div class="table-card">
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Transacciones</th>
                                <th>Ingresos</th>
                                <th>Ganancia</th>
                                <th>Margen Prom.</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.entries(monthly).map(([date, data]) => `
                                <tr>
                                    <td>${date}</td>
                                    <td>${data.items}</td>
                                    <td>$${data.revenue.toFixed(2)}</td>
                                    <td style="color:var(--success)">$${data.profit.toFixed(2)}</td>
                                    <td>${((data.profit / data.revenue) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('exportCSV').addEventListener('click', () => {
            let csv = 'Fecha,Transacciones,Ingresos,Ganancia,Margen\n';
            Object.entries(monthly).forEach(([date, data]) => {
                csv += `${date},${data.items},${data.revenue.toFixed(2)},${data.profit.toFixed(2)},${((data.profit / data.revenue) * 100).toFixed(1)}%\n`;
            });
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('hidden', '');
            a.setAttribute('href', url);
            a.setAttribute('download', 'reporte_ventas.csv');
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    },

    showToast(message) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
};
