// dashboard.js - ModaFina Dashboard Logic

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initial State
    let filteredData = [...modafinaData];
    let activeFilters = {
        startDate: "",
        endDate: "",
        category: "all",
        size: "all",
        state: "all",
        payment: "all"
    };

    // Table pagination state
    let currentPage = 1;
    const rowsPerPage = 10;
    let searchProduct = "";

    // ApexCharts references
    let charts = {};

    // 2. DOM Elements
    const elements = {
        kpiFaturamento: document.getElementById("kpi-faturamento"),
        kpiPedidos: document.getElementById("kpi-pedidos"),
        kpiPecas: document.getElementById("kpi-pecas"),
        kpiTicket: document.getElementById("kpi-ticket"),
        kpiAvaliacao: document.getElementById("kpi-avaliacao"),
        
        filterStartDate: document.getElementById("filter-start-date"),
        filterEndDate: document.getElementById("filter-end-date"),
        filterCategory: document.getElementById("filter-category"),
        filterSize: document.getElementById("filter-size"),
        filterState: document.getElementById("filter-state"),
        filterPayment: document.getElementById("filter-payment"),
        btnResetFilters: document.getElementById("btn-reset-filters"),
        btnThemeToggle: document.getElementById("btn-theme-toggle"),
        themeIcon: document.getElementById("theme-icon"),
        
        tableBody: document.getElementById("table-body"),
        tableSearch: document.getElementById("table-search"),
        tableInfo: document.getElementById("table-info"),
        paginationWrapper: document.getElementById("pagination-wrapper"),
        btnExportCsv: document.getElementById("btn-export-csv")
    };

    // Helper: Format BRL Currency
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(value);
    };

    // Helper: Get Month Name in Portuguese
    const getMonthName = (monthStr) => {
        const months = {
            "01": "Jan", "02": "Fev", "03": "Mar", "04": "Abr",
            "05": "Mai", "06": "Jun", "07": "Jul", "08": "Ago",
            "09": "Set", "10": "Out", "11": "Nov", "12": "Dez"
        };
        return months[monthStr] || monthStr;
    };

    // 3. Initialize dynamic filter dropdowns from data
    const initFilterDropdowns = () => {
        const categories = new Set();
        const sizes = new Set();
        const states = new Set();
        const payments = new Set();

        modafinaData.forEach(item => {
            if (item.categoria_produto) categories.add(item.categoria_produto);
            if (item.tamanho) sizes.add(item.tamanho);
            if (item.estado) states.add(item.estado);
            if (item.forma_pagamento) payments.add(item.forma_pagamento);
        });

        // Helper to append options sorted
        const populateSelect = (selectEl, setValues) => {
            Array.from(setValues).sort().forEach(val => {
                const opt = document.createElement("option");
                opt.value = val;
                opt.textContent = val;
                selectEl.appendChild(opt);
            });
        };

        populateSelect(elements.filterCategory, categories);
        populateSelect(elements.filterSize, sizes);
        populateSelect(elements.filterState, states);
        populateSelect(elements.filterPayment, payments);
    };

    // 4. Calculate KPIs
    const updateKPIs = () => {
        const totalFaturamento = filteredData.reduce((sum, item) => sum + (item.faturamento || 0), 0);
        const totalPedidos = filteredData.length;
        const totalPecas = filteredData.reduce((sum, item) => sum + (item.quantidade || 0), 0);
        const ticketMedio = totalPedidos > 0 ? (totalFaturamento / totalPedidos) : 0;
        const totalNota = filteredData.reduce((sum, item) => sum + (item.nota_avaliacao || 0), 0);
        const notaMedia = totalPedidos > 0 ? (totalNota / totalPedidos) : 0;

        elements.kpiFaturamento.textContent = formatCurrency(totalFaturamento);
        elements.kpiPedidos.textContent = totalPedidos.toLocaleString("pt-BR");
        elements.kpiPecas.textContent = totalPecas.toLocaleString("pt-BR");
        elements.kpiTicket.textContent = formatCurrency(ticketMedio);
        elements.kpiAvaliacao.textContent = notaMedia.toFixed(2);
    };

    // 5. Aggregate Data for Charts
    const getChartData = () => {
        // A. Sales Over Time (Monthly aggregation)
        const monthlySales = {};
        filteredData.forEach(item => {
            if (item.data_venda) {
                const month = item.data_venda.substring(5, 7); // extract MM from YYYY-MM-DD
                monthlySales[month] = (monthlySales[month] || 0) + (item.faturamento || 0);
            }
        });
        const sortedMonths = Object.keys(monthlySales).sort();
        const salesTimeCategories = sortedMonths.map(m => getMonthName(m));
        const salesTimeValues = sortedMonths.map(m => Math.round(monthlySales[m] * 100) / 100);

        // B. Revenue & Orders by Category
        const categoryData = {};
        filteredData.forEach(item => {
            const cat = item.categoria_produto || "Outros";
            if (!categoryData[cat]) {
                categoryData[cat] = { revenue: 0, orders: 0, totalRating: 0 };
            }
            categoryData[cat].revenue += (item.faturamento || 0);
            categoryData[cat].orders += 1;
            categoryData[cat].totalRating += (item.nota_avaliacao || 0);
        });
        const categories = Object.keys(categoryData).sort((a, b) => categoryData[b].revenue - categoryData[a].revenue);
        const catRevenues = categories.map(c => Math.round(categoryData[c].revenue * 100) / 100);
        const catOrders = categories.map(c => categoryData[c].orders);
        const catAvgRatings = categories.map(c => Math.round((categoryData[c].totalRating / categoryData[c].orders) * 100) / 100);

        // C. Revenue by State
        const stateSales = {};
        filteredData.forEach(item => {
            const state = item.estado || "Desconhecido";
            stateSales[state] = (stateSales[state] || 0) + (item.faturamento || 0);
        });
        const sortedStates = Object.keys(stateSales).sort((a, b) => stateSales[b] - stateSales[a]);
        const stateCategories = sortedStates;
        const stateValues = sortedStates.map(s => Math.round(stateSales[s] * 100) / 100);

        // D. Payment Method proportions
        const paymentSales = {};
        filteredData.forEach(item => {
            const pay = item.forma_pagamento || "Outros";
            paymentSales[pay] = (paymentSales[pay] || 0) + 1;
        });
        const paymentMethods = Object.keys(paymentSales);
        const paymentCounts = paymentMethods.map(p => paymentSales[p]);

        // E. Size distribution
        const sizeSales = {};
        filteredData.forEach(item => {
            const size = item.tamanho || "Padrão";
            sizeSales[size] = (sizeSales[size] || 0) + (item.faturamento || 0);
        });
        // Sort standard clothes sizes logically
        const sizeOrder = ["PP", "P", "M", "G", "GG", "EG", "EGG"];
        const sizes = Object.keys(sizeSales).sort((a, b) => {
            const idxA = sizeOrder.indexOf(a);
            const idxB = sizeOrder.indexOf(b);
            if (idxA === -1 && idxB === -1) return a.localeCompare(b);
            if (idxA === -1) return 1;
            if (idxB === -1) return -1;
            return idxA - idxB;
        });
        const sizeValues = sizes.map(s => Math.round(sizeSales[s] * 100) / 100);

        return {
            salesTime: { categories: salesTimeCategories, series: salesTimeValues },
            categoryRevenue: { categories, series: catRevenues },
            categoryOrders: { categories, series: catOrders },
            stateRevenue: { categories: stateCategories, series: stateValues },
            paymentMethod: { categories: paymentMethods, series: paymentCounts },
            sizeRevenue: { categories: sizes, series: sizeValues },
            categoryRating: { categories, series: catAvgRatings }
        };
    };

    // 6. Theme Config Helper
    const getThemeConfig = () => {
        const isDark = !document.body.classList.contains("light-theme");
        return {
            mode: isDark ? "dark" : "light",
            textColor: isDark ? "#9ca3af" : "#475569",
            borderColor: isDark ? "#374151" : "#e2e8f0",
            tooltipBg: isDark ? "#1f2937" : "#ffffff"
        };
    };

    // 7. Initialize Charts
    const initCharts = () => {
        const data = getChartData();
        const theme = getThemeConfig();

        const commonOptions = {
            chart: {
                fontFamily: "Outfit, sans-serif",
                toolbar: { show: false },
                background: "transparent"
            },
            theme: {
                mode: theme.mode
            },
            grid: {
                borderColor: theme.borderColor,
                strokeDashArray: 4
            },
            legend: {
                labels: { colors: theme.textColor }
            }
        };

        // Chart 1: Sales over time (Monthly Area Chart)
        charts.salesTime = new ApexCharts(document.getElementById("chart-sales-time"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "area",
                height: 320
            },
            stroke: {
                curve: "smooth",
                width: 3,
                colors: ["#6366f1"]
            },
            fill: {
                type: "gradient",
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.45,
                    opacityTo: 0.05,
                    stops: [0, 100],
                    colorStops: [
                        { offset: 0, color: "#6366f1", opacity: 0.4 },
                        { offset: 100, color: "#6366f1", opacity: 0.0 }
                    ]
                }
            },
            series: [{
                name: "Faturamento",
                data: data.salesTime.series
            }],
            xaxis: {
                categories: data.salesTime.categories,
                labels: { style: { colors: theme.textColor } }
            },
            yaxis: {
                labels: {
                    formatter: val => formatCurrency(val),
                    style: { colors: theme.textColor }
                }
            },
            tooltip: {
                y: { formatter: val => formatCurrency(val) }
            }
        });

        // Chart 2: Revenue by Category (Horizontal Bar Chart)
        charts.categoryRevenue = new ApexCharts(document.getElementById("chart-category-revenue"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "bar",
                height: 320
            },
            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 4,
                    barHeight: "55%",
                    distributed: true
                }
            },
            colors: ["#6366f1", "#10b981", "#06b6d4", "#f59e0b", "#ef4444"],
            series: [{
                name: "Faturamento",
                data: data.categoryRevenue.series
            }],
            xaxis: {
                categories: data.categoryRevenue.categories,
                labels: {
                    formatter: val => formatCurrency(val),
                    style: { colors: theme.textColor }
                }
            },
            yaxis: {
                labels: { style: { colors: theme.textColor } }
            },
            tooltip: {
                y: { formatter: val => formatCurrency(val) }
            }
        });

        // Chart 3: Order distribution by category (Donut Chart)
        charts.categoryOrders = new ApexCharts(document.getElementById("chart-category-orders"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "donut",
                height: 320
            },
            stroke: { show: false },
            colors: ["#6366f1", "#10b981", "#06b6d4", "#f59e0b", "#ef4444"],
            labels: data.categoryOrders.categories,
            series: data.categoryOrders.series,
            dataLabels: { enabled: true },
            plotOptions: {
                pie: {
                    donut: {
                        size: "70%",
                        labels: {
                            show: true,
                            name: {
                                show: true,
                                style: { colors: theme.textColor }
                            },
                            value: {
                                show: true,
                                color: theme.textColor,
                                formatter: val => parseInt(val).toLocaleString("pt-BR")
                            },
                            total: {
                                show: true,
                                color: theme.textColor,
                                label: "Total",
                                formatter: w => {
                                    return w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString("pt-BR");
                                }
                            }
                        }
                    }
                }
            }
        });

        // Chart 4: Revenue by State (Vertical Bar Chart)
        charts.stateRevenue = new ApexCharts(document.getElementById("chart-state-revenue"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "bar",
                height: 320
            },
            plotOptions: {
                bar: {
                    borderRadius: 4,
                    columnWidth: "50%"
                }
            },
            fill: {
                type: "gradient",
                gradient: {
                    shade: "dark",
                    type: "vertical",
                    gradientToColors: ["#818cf8"],
                    stops: [0, 100]
                }
            },
            colors: ["#4f46e5"],
            series: [{
                name: "Faturamento",
                data: data.stateRevenue.series
            }],
            xaxis: {
                categories: data.stateRevenue.categories,
                labels: { style: { colors: theme.textColor } }
            },
            yaxis: {
                labels: {
                    formatter: val => formatCurrency(val),
                    style: { colors: theme.textColor }
                }
            },
            tooltip: {
                y: { formatter: val => formatCurrency(val) }
            }
        });

        // Chart 5: Payment Methods (Pie Chart)
        charts.paymentMethod = new ApexCharts(document.getElementById("chart-payment-method"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "pie",
                height: 320
            },
            stroke: { show: false },
            colors: ["#10b981", "#6366f1", "#f59e0b"],
            labels: data.paymentMethod.categories,
            series: data.paymentMethod.series,
            legend: { position: "bottom" }
        });

        // Chart 6: Average Evaluation by Category (Radar Chart)
        charts.categoryRating = new ApexCharts(document.getElementById("chart-category-rating"), {
            ...commonOptions,
            chart: {
                ...commonOptions.chart,
                type: "radar",
                height: 320
            },
            colors: ["#ef4444"],
            series: [{
                name: "Avaliação Média",
                data: data.categoryRating.series
            }],
            xaxis: {
                categories: data.categoryRating.categories,
                labels: { style: { colors: theme.textColor } }
            },
            yaxis: {
                min: 0,
                max: 5,
                tickAmount: 5,
                labels: { style: { colors: theme.textColor } }
            },
            markers: {
                size: 4,
                colors: ["#fff"],
                strokeColor: "#ef4444",
                strokeWidth: 2
            }
        });

        // Render all charts
        Object.keys(charts).forEach(key => charts[key].render());
    };

    // 8. Update Charts when filter changes
    const updateCharts = () => {
        const data = getChartData();
        const theme = getThemeConfig();

        charts.salesTime.updateOptions({
            xaxis: { categories: data.salesTime.categories }
        });
        charts.salesTime.updateSeries([{ data: data.salesTime.series }]);

        charts.categoryRevenue.updateOptions({
            xaxis: { categories: data.categoryRevenue.categories }
        });
        charts.categoryRevenue.updateSeries([{ data: data.categoryRevenue.series }]);

        charts.categoryOrders.updateOptions({
            labels: data.categoryOrders.categories
        });
        charts.categoryOrders.updateSeries(data.categoryOrders.series);

        charts.stateRevenue.updateOptions({
            xaxis: { categories: data.stateRevenue.categories }
        });
        charts.stateRevenue.updateSeries([{ data: data.stateRevenue.series }]);

        charts.paymentMethod.updateOptions({
            labels: data.paymentMethod.categories
        });
        charts.paymentMethod.updateSeries(data.paymentMethod.series);

        charts.categoryRating.updateOptions({
            xaxis: { categories: data.categoryRating.categories }
        });
        charts.categoryRating.updateSeries([{ data: data.categoryRating.series }]);
    };

    // 9. Process data filter logic
    const applyFilters = () => {
        filteredData = modafinaData.filter(item => {
            // Date Filter
            if (activeFilters.startDate && item.data_venda < activeFilters.startDate) return false;
            if (activeFilters.endDate && item.data_venda > activeFilters.endDate) return false;
            
            // Category Filter
            if (activeFilters.category !== "all" && item.categoria_produto !== activeFilters.category) return false;
            
            // Size Filter
            if (activeFilters.size !== "all" && item.tamanho !== activeFilters.size) return false;
            
            // State Filter
            if (activeFilters.state !== "all" && item.estado !== activeFilters.state) return false;
            
            // Payment Filter
            if (activeFilters.payment !== "all" && item.forma_pagamento !== activeFilters.payment) return false;

            return true;
        });

        // Re-evaluate values
        updateKPIs();
        updateCharts();
        currentPage = 1;
        renderTable();
    };

    // 10. Populate & Paginate transaction table
    const renderTable = () => {
        // Apply secondary search term to filtered dataset
        let tableData = [...filteredData];
        if (searchProduct.trim() !== "") {
            const term = searchProduct.toLowerCase();
            tableData = tableData.filter(item => 
                (item.categoria_produto && item.categoria_produto.toLowerCase().includes(term)) ||
                (item.tamanho && item.tamanho.toLowerCase().includes(term)) ||
                (item.estado && item.estado.toLowerCase().includes(term)) ||
                (item.forma_pagamento && item.forma_pagamento.toLowerCase().includes(term))
            );
        }

        // Pagination math
        const totalRows = tableData.length;
        const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = Math.min(startIndex + rowsPerPage, totalRows);
        const paginatedRows = tableData.slice(startIndex, endIndex);

        // Render Table rows
        elements.tableBody.innerHTML = "";
        if (paginatedRows.length === 0) {
            elements.tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">Nenhum registro encontrado.</td></tr>`;
        } else {
            paginatedRows.forEach(item => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${item.data_venda}</td>
                    <td><span class="badge badge-primary">${item.categoria_produto}</span></td>
                    <td><span class="badge badge-info">${item.tamanho}</span></td>
                    <td>${formatCurrency(item.preco)}</td>
                    <td>${item.quantidade}</td>
                    <td><span class="badge badge-warning">${item.estado}</span></td>
                    <td><span class="badge badge-success">${item.forma_pagamento}</span></td>
                `;
                elements.tableBody.appendChild(tr);
            });
        }

        // Render Info Label
        elements.tableInfo.textContent = totalRows > 0 
            ? `Mostrando ${startIndex + 1} a ${endIndex} de ${totalRows} registros`
            : "Nenhum registro";

        // Render Pagination buttons
        elements.paginationWrapper.innerHTML = "";
        
        // Prev button
        const prevBtn = document.createElement("button");
        prevBtn.className = `page-btn ${currentPage === 1 ? 'disabled' : ''}`;
        prevBtn.innerHTML = `<i class="fas fa-chevron-left"></i>`;
        prevBtn.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                renderTable();
            }
        });
        elements.paginationWrapper.appendChild(prevBtn);

        // Smart pagination rendering (limit showing max 5 page numbers)
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, startPage + 4);
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement("button");
            pageBtn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener("click", () => {
                currentPage = i;
                renderTable();
            });
            elements.paginationWrapper.appendChild(pageBtn);
        }

        // Next button
        const nextBtn = document.createElement("button");
        nextBtn.className = `page-btn ${currentPage === totalPages ? 'disabled' : ''}`;
        nextBtn.innerHTML = `<i class="fas fa-chevron-right"></i>`;
        nextBtn.addEventListener("click", () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderTable();
            }
        });
        elements.paginationWrapper.appendChild(nextBtn);
    };

    // 11. Event Listeners for Filters
    const setupFilterListeners = () => {
        elements.filterStartDate.addEventListener("change", (e) => {
            activeFilters.startDate = e.target.value;
            applyFilters();
        });
        elements.filterEndDate.addEventListener("change", (e) => {
            activeFilters.endDate = e.target.value;
            applyFilters();
        });
        elements.filterCategory.addEventListener("change", (e) => {
            activeFilters.category = e.target.value;
            applyFilters();
        });
        elements.filterSize.addEventListener("change", (e) => {
            activeFilters.size = e.target.value;
            applyFilters();
        });
        elements.filterState.addEventListener("change", (e) => {
            activeFilters.state = e.target.value;
            applyFilters();
        });
        elements.filterPayment.addEventListener("change", (e) => {
            activeFilters.payment = e.target.value;
            applyFilters();
        });

        // Search Input in Table
        elements.tableSearch.addEventListener("input", (e) => {
            searchProduct = e.target.value;
            currentPage = 1;
            renderTable();
        });

        // Reset Button
        elements.btnResetFilters.addEventListener("click", () => {
            activeFilters = {
                startDate: "",
                endDate: "",
                category: "all",
                size: "all",
                state: "all",
                payment: "all"
            };
            elements.filterStartDate.value = "";
            elements.filterEndDate.value = "";
            elements.filterCategory.value = "all";
            elements.filterSize.value = "all";
            elements.filterState.value = "all";
            elements.filterPayment.value = "all";
            elements.tableSearch.value = "";
            searchProduct = "";
            
            applyFilters();
        });
    };

    // 12. Theme toggler
    elements.btnThemeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-theme");
        
        // Update Icon
        const isDark = !document.body.classList.contains("light-theme");
        if (isDark) {
            elements.themeIcon.className = "fas fa-sun";
        } else {
            elements.themeIcon.className = "fas fa-moon";
        }

        // Update charts theme dynamically
        const theme = getThemeConfig();
        Object.keys(charts).forEach(key => {
            charts[key].updateOptions({
                theme: { mode: theme.mode },
                grid: { borderColor: theme.borderColor },
                xaxis: { labels: { style: { colors: theme.textColor } } },
                yaxis: { labels: { style: { colors: theme.textColor } } },
                legend: { labels: { colors: theme.textColor } }
            });
        });
    });

    // 13. Export data to CSV
    elements.btnExportCsv.addEventListener("click", () => {
        if (filteredData.length === 0) {
            alert("Não há dados para exportar.");
            return;
        }

        const headers = ["data_venda", "categoria_produto", "tamanho", "preco", "quantidade", "estado", "forma_pagamento", "faturamento"];
        let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for proper Excel UTF-8 representation
        csvContent += headers.join(";") + "\n";

        filteredData.forEach(row => {
            const line = [
                row.data_venda,
                row.categoria_produto,
                row.tamanho,
                row.preco,
                row.quantidade,
                row.estado,
                row.forma_pagamento,
                row.faturamento
            ];
            csvContent += line.join(";") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `ModaFina_Export_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // 14. Run initialization
    initFilterDropdowns();
    updateKPIs();
    initCharts();
    setupFilterListeners();
    renderTable();
});
