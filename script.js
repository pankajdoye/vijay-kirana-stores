document.addEventListener('DOMContentLoaded', () => {
    // ---- Navigation & UI Basics ----
    const navLinks = document.querySelectorAll('.nav-links a:not(#logoutBtn)');
    const sections = document.querySelectorAll('.page-section');
    const menuBtn = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');
    const globalSearchInput = document.getElementById('globalSearchInput');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const nowStamp = new Date().toISOString().slice(0, 10);

    // ---- Theme Mode ----
    const savedTheme = localStorage.getItem('vks_theme') || 'light';
    document.body.classList.toggle('dark-theme', savedTheme === 'dark');
    if (themeToggleBtn) {
        themeToggleBtn.innerHTML = savedTheme === 'dark'
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
        themeToggleBtn.addEventListener('click', () => {
            const dark = document.body.classList.toggle('dark-theme');
            localStorage.setItem('vks_theme', dark ? 'dark' : 'light');
            themeToggleBtn.innerHTML = dark
                ? '<i class="fa-solid fa-sun"></i>'
                : '<i class="fa-solid fa-moon"></i>';
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            link.classList.add('active');
            
            const targetId = link.getAttribute('data-section');
            const targetSection = document.getElementById(targetId);
            if(targetSection) {
                targetSection.classList.add('active');
                targetSection.classList.remove('fade-in');
                void targetSection.offsetWidth;
                targetSection.classList.add('fade-in');
            }

            if (window.innerWidth <= 992) {
                sidebar.classList.remove('open');
            }

            if (globalSearchInput) {
                globalSearchInput.value = '';
                runGlobalSearch('');
            }
        });
    });

    menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });

    // ---- Authentication Logout ----
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('isLoggedIn');
            window.location.href = 'index.html';
        });
    }

    // ---- Modals Logic ----
    const modalOverlay = document.getElementById('modalOverlay');
    const closeBtns = document.querySelectorAll('.close-modal');
    
    function openModal(modalId) {
        modalOverlay.classList.add('active');
        document.querySelectorAll('.custom-modal').forEach(m => m.style.display = 'none');
        document.getElementById(modalId).style.display = 'block';
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
    }

    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // ---- Monthly Sales Modal ----
    let salesData = [];
    let salesEditMode = false;
    const onlineIncomeSources = [
        { name: 'Blinkit', icon: 'fa-bolt', today: 4200, monthly: 78000 },
        { name: 'Amazon', icon: 'fa-cart-shopping', today: 3600, monthly: 64200 },
        { name: 'Big Bazaar', icon: 'fa-store', today: 2100, monthly: 38800 },
        { name: 'JioMart', icon: 'fa-basket-shopping', today: 1900, monthly: 33200 },
        { name: 'Swiggy Instamart', icon: 'fa-motorcycle', today: 1600, monthly: 27400 },
        { name: 'Flipkart', icon: 'fa-box-open', today: 1400, monthly: 21900 }
    ];

    const monthlySalesCard = document.getElementById('monthlySalesCard');
    if (monthlySalesCard) {
        monthlySalesCard.addEventListener('click', () => {
            generateSalesData();
            openModal('salesModal');
        });
    }

    const pendingPaymentsCard = document.getElementById('pendingPaymentsCard');
    if (pendingPaymentsCard) {
        pendingPaymentsCard.addEventListener('click', () => {
            showSection('payments');
        });
    }

    function showSection(sectionId) {
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-section') === sectionId);
        });
        sections.forEach(section => {
            const isTarget = section.id === sectionId;
            section.classList.toggle('active', isTarget);
            if (isTarget) {
                section.classList.remove('fade-in');
                void section.offsetWidth;
                section.classList.add('fade-in');
            }
        });
        if (globalSearchInput) {
            runGlobalSearch(globalSearchInput.value);
        }
    }

    function renderOnlineIncomeSources() {
        const onlineIncomeGrid = document.getElementById('onlineIncomeGrid');
        if (!onlineIncomeGrid) return;

        onlineIncomeGrid.innerHTML = onlineIncomeSources.map(source => `
            <div class="online-income-card">
                <div class="online-income-head">
                    <h4><i class="fa-solid ${source.icon}"></i> ${source.name}</h4>
                    <span class="chip">Active</span>
                </div>
                <div class="online-income-values">
                    <p>Today: <strong>₹${source.today.toLocaleString('en-IN')}</strong></p>
                    <p>Month: <strong>₹${source.monthly.toLocaleString('en-IN')}</strong></p>
                </div>
            </div>
        `).join('');

        const totalIncome = onlineIncomeSources.reduce((sum, source) => sum + source.monthly, 0);
        const totalTarget = document.getElementById('onlineIncomeTotal');
        if (totalTarget) {
            totalTarget.textContent = `₹${totalIncome.toLocaleString('en-IN')}`;
        }
    }

    renderOnlineIncomeSources();

    const onlineIncomeCsvBtn = document.getElementById('onlineIncomeCsvBtn');
    if (onlineIncomeCsvBtn) {
        onlineIncomeCsvBtn.addEventListener('click', () => {
            const lines = ['Source,Today Income,Monthly Income'];
            onlineIncomeSources.forEach(source => {
                lines.push(`${source.name},${source.today},${source.monthly}`);
            });
            downloadFile(lines.join('\n'), `online-income-${nowStamp}.csv`, 'text/csv;charset=utf-8;');
        });
    }

    const onlineIncomePdfBtn = document.getElementById('onlineIncomePdfBtn');
    if (onlineIncomePdfBtn) {
        onlineIncomePdfBtn.addEventListener('click', () => {
            const rows = onlineIncomeSources.map(source => ({
                line: `${source.name} | Today: Rs ${source.today.toLocaleString('en-IN')} | Month: Rs ${source.monthly.toLocaleString('en-IN')}`
            }));
            generatePdfReport('Online Income Sources Report', rows.map(r => r.line), `online-income-report-${nowStamp}.pdf`);
        });
    }

    function generateSalesData() {
        if (!salesData.length) {
            salesData = Array.from({ length: 30 }, (_, i) => ({
                day: i + 1,
                amount: Math.floor(Math.random() * 5000) + 1500
            }));
        }
        renderSalesData();
    }

    function renderSalesData() {
        const tbody = document.getElementById('salesTableBody');
        const salesMiniChart = document.getElementById('salesMiniChart');
        if (!tbody || !salesMiniChart) return;

        tbody.innerHTML = '';
        salesMiniChart.innerHTML = '';
        const maxValue = Math.max(...salesData.map(item => item.amount), 1);

        salesData.forEach((entry, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>Day ${entry.day}</td>
                <td><strong>₹${entry.amount.toLocaleString('en-IN')}</strong></td>
                <td>
                    <input type="number" min="0" value="${entry.amount}" data-day="${entry.day}" class="form-control sales-edit-input" ${salesEditMode ? '' : 'disabled'}>
                </td>
            `;
            tbody.appendChild(tr);

            const bar = document.createElement('div');
            bar.className = 'sales-mini-bar';
            bar.title = `Day ${entry.day}: ₹${entry.amount.toLocaleString('en-IN')}`;
            bar.style.height = `${Math.max((entry.amount / maxValue) * 100, 8)}%`;
            salesMiniChart.appendChild(bar);
            if (index === salesData.length - 1) {
                salesMiniChart.lastChild.classList.add('last-bar');
            }
        });
    }

    // ---- Suppliers Modal ----
    const suppliersData = {
        'reliance': { name: 'Reliance Wholesale', contact: '+91 98765 43210', address: 'Industrial Area, Phase 1', products: 'FMCG, Groceries, Oils', lastOrder: '15-Apr-2026' },
        'metro': { name: 'Metro Cash & Carry', contact: '+91 91234 56789', address: 'Highway Road, Sector 5', products: 'Bulk Staples, Cleaning Supplies', lastOrder: '10-Apr-2026' },
        'local': { name: 'Local Farm Supplier', contact: '+91 99887 76655', address: 'Main City Market', products: 'Fresh Vegetables, Milk, Eggs', lastOrder: '21-Apr-2026' }
    };

    document.querySelectorAll('.clickable-supplier').forEach(card => {
        card.addEventListener('click', () => {
            const key = card.getAttribute('data-supplier');
            const data = suppliersData[key];
            if(data) {
                document.getElementById('modSupName').innerText = data.name;
                document.getElementById('modSupContact').innerText = data.contact;
                document.getElementById('modSupAddress').innerText = data.address;
                document.getElementById('modSupProducts').innerText = data.products;
                document.getElementById('modSupLastOrder').innerText = data.lastOrder;
                
                document.getElementById('orderProduct').value = '';
                document.getElementById('orderQty').value = '';
                document.getElementById('orderSuccessMsg').style.display = 'none';
                document.getElementById('supplierOrderFormContainer').style.display = 'none';
                
                openModal('supplierModal');
            }
        });
    });

    const showOrderFormBtn = document.getElementById('showOrderFormBtn');
    if (showOrderFormBtn) {
        showOrderFormBtn.addEventListener('click', () => {
            document.getElementById('supplierOrderFormContainer').style.display = 'block';
            document.getElementById('orderProduct').focus();
        });
    }

    document.getElementById('submitOrderBtn').addEventListener('click', () => {
        const prod = document.getElementById('orderProduct').value.trim();
        const qty = parseInt(document.getElementById('orderQty').value, 10);
        if(prod && qty > 0) {
            document.getElementById('orderSuccessMsg').style.display = 'block';
            setTimeout(() => closeModal(), 2000);
        } else {
            alert('Please enter product and quantity');
        }
    });

    // ---- Stock Products (20 items) ----
    let stockProducts = [
        { name: 'Rice', price: '₹80/kg', status: 'in-stock', image: 'rice.jpg' },
        { name: 'Atta', price: '₹60/kg', status: 'in-stock', image: 'atta.jpg' },
        { name: 'Sugar', price: '₹45/kg', status: 'in-stock', image: 'sugar.jpg' },
        { name: 'Milk', price: '₹30/pkt', status: 'in-stock', image: 'milk.jpg' },
        { name: 'Biscuits', price: '₹10/pkt', status: 'in-stock', image: 'biscuits.jpg' },
        { name: 'Mustard Oil', price: '₹170/ltr', status: 'in-stock', image: 'mustard oil.jpg' },
        { name: 'Soap', price: '₹35/pc', status: 'in-stock', image: 'soap.jpg' },
        { name: 'Detergent', price: '₹110/kg', status: 'low-stock', image: 'detergent.jpg' },
        { name: 'Noodle', price: '₹15/pkt', status: 'in-stock', image: 'noodle.jpg' }
    ];

    function getStockImageByName(name) {
        const query = encodeURIComponent(`${name} grocery`);
        return `https://source.unsplash.com/800x500/?${query}`;
    }

    function renderStockProducts() {
        const stockGrid = document.getElementById('stockProductsGrid');
        if (!stockGrid) return;

        stockGrid.innerHTML = stockProducts.map((product, index) => `
            <div class="product-card">
                <div class="product-img-wrapper">
                    <img src="${product.image || getStockImageByName(product.name)}" alt="${product.name}" onerror="this.onerror=null;this.src='https://picsum.photos/seed/fallbackstock/800/500';">
                </div>
                <div class="product-details">
                    <div class="product-title-row">
                        <h4>${product.name}</h4>
                        <span class="stock-badge ${product.status}">${product.status === 'low-stock' ? 'Low Stock' : 'In Stock'}</span>
                    </div>
                    <p class="price">${product.price}</p>
                    <button class="btn btn-outline btn-remove-stock" data-stock-index="${index}"><i class="fa-solid fa-trash"></i> Remove</button>
                </div>
            </div>
        `).join('');

        stockGrid.querySelectorAll('.btn-remove-stock').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-stock-index'), 10);
                if (Number.isInteger(idx)) {
                    stockProducts.splice(idx, 1);
                    renderStockProducts();
                }
            });
        });

        const lowStockItemsCount = document.getElementById('lowStockItemsCount');
        if (lowStockItemsCount) {
            lowStockItemsCount.textContent = stockProducts.filter(item => item.status === 'low-stock').length;
        }
    }

    renderStockProducts();

    const addStockBtn = document.getElementById('addStockBtn');
    const saveStockBtn = document.getElementById('saveStockBtn');
    if (addStockBtn) {
        addStockBtn.addEventListener('click', () => {
            document.getElementById('newStockName').value = '';
            document.getElementById('newStockPrice').value = '';
            document.getElementById('newStockStatus').value = 'in-stock';
            document.getElementById('newStockImageFile').value = '';
            openModal('stockModal');
        });
    }

    if (saveStockBtn) {
        saveStockBtn.addEventListener('click', () => {
            const name = document.getElementById('newStockName').value.trim();
            const price = document.getElementById('newStockPrice').value.trim();
            const status = document.getElementById('newStockStatus').value;
            const imageFileInput = document.getElementById('newStockImageFile');

            if (!name || !price) {
                alert('Please enter item name and price.');
                return;
            }

            let defaultImage = getStockImageByName(name);
            
            if (imageFileInput && imageFileInput.files && imageFileInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    stockProducts.unshift({
                        name,
                        price,
                        status,
                        image: e.target.result
                    });
                    renderStockProducts();
                    closeModal();
                };
                reader.readAsDataURL(imageFileInput.files[0]);
                return;
            }

            stockProducts.unshift({
                name,
                price,
                status,
                image: defaultImage
            });
            renderStockProducts();
            closeModal();
        });
    }

    // ---- Pending Payments Data & Filter ----
    const paymentsData = [
        { name: 'Ramesh Patil', amount: 1500, due: '15-Apr-2026', delay: 7, avatar: 'R', color: 'd32f2f' },
        { name: 'Sunita Sharma', amount: 0, due: '-', delay: 0, avatar: 'S', color: '2e7d32', paid: true },
        { name: 'Amit Jadhav', amount: 750, due: '20-Apr-2026', delay: 2, avatar: 'A', color: 'd32f2f' },
        { name: 'Vikram Singh', amount: 4200, due: '10-Apr-2026', delay: 12, avatar: 'V', color: 'd32f2f' },
        { name: 'Priya Desai', amount: 0, due: '-', delay: 0, avatar: 'P', color: '2e7d32', paid: true },
        { name: 'Kunal Joshi', amount: 300, due: '18-Apr-2026', delay: 4, avatar: 'K', color: 'd32f2f' }
    ];

    function updateQuickStats() {
        const delayedCount = paymentsData.filter(p => !p.paid && p.delay > 5).length;
        const delayedTarget = document.getElementById('delayedPaymentsCount');
        if (delayedTarget) delayedTarget.textContent = delayedCount;
    }

    let isPaymentsFiltered = false;

    function getActivePaymentsData() {
        return isPaymentsFiltered ? paymentsData.filter(p => p.delay > 5) : paymentsData;
    }

    function renderPayments(filterDelayed = false) {
        const tbody = document.getElementById('paymentsTableBody');
        if(!tbody) return;
        tbody.innerHTML = '';
        
        isPaymentsFiltered = filterDelayed;
        const filtered = getActivePaymentsData();

        filtered.forEach(p => {
            const tr = document.createElement('tr');
            if(!p.paid) tr.className = 'row-pending';
            
            let statusHtml = p.paid ? `<span class="badge badge-paid">Paid</span>` : `<span class="badge badge-pending">Pending</span>`;
            let delayHtml = p.delay > 0 ? `<span style="${p.delay > 5 ? 'color: red; font-weight: bold;' : ''}">${p.delay} days</span>` : '-';
            
            tr.innerHTML = `
                <td>
                    <div class="td-user">
                        <img src="https://ui-avatars.com/api/?name=${p.name.replace(' ','+')}&background=${p.paid?'e8f5e9':'fce4e4'}&color=${p.color}" alt="${p.avatar}">
                        <span>${p.name}</span>
                    </div>
                </td>
                <td class="amount ${!p.paid ? 'fw-bold' : ''}">₹${p.amount}</td>
                <td>${p.due}</td>
                <td>${delayHtml}</td>
                <td>${statusHtml}</td>
            `;
            tbody.appendChild(tr);
        });
    }
    
    renderPayments();
    updateQuickStats();

    const filterDelayedBtn = document.getElementById('filterDelayedBtn');
    if(filterDelayedBtn) {
        filterDelayedBtn.addEventListener('click', () => {
            isPaymentsFiltered = !isPaymentsFiltered;
            if(isPaymentsFiltered) {
                filterDelayedBtn.classList.remove('btn-outline');
                filterDelayedBtn.classList.add('btn-primary');
            } else {
                filterDelayedBtn.classList.add('btn-outline');
                filterDelayedBtn.classList.remove('btn-primary');
            }
            renderPayments(isPaymentsFiltered);
        });
    }

    const paymentsCsvBtn = document.getElementById('paymentsCsvBtn');
    if (paymentsCsvBtn) {
        paymentsCsvBtn.addEventListener('click', () => {
            const rows = getActivePaymentsData();
            const lines = ['Customer Name,Amount,Due Date,Days Delayed,Status'];
            rows.forEach(row => {
                lines.push(`${row.name},${row.amount},${row.due},${row.delay},${row.paid ? 'Paid' : 'Pending'}`);
            });
            downloadFile(lines.join('\n'), 'pending-payments.csv', 'text/csv;charset=utf-8;');
        });
    }

    const paymentsPdfBtn = document.getElementById('paymentsPdfBtn');
    if (paymentsPdfBtn) {
        paymentsPdfBtn.addEventListener('click', () => {
            const rows = getActivePaymentsData();
            const lines = rows.map(row => `${row.name} | Rs ${row.amount} | Due: ${row.due} | Delay: ${row.delay} days | ${row.paid ? 'Paid' : 'Pending'}`);
            generatePdfReport('Pending Payments Report', lines, `pending-payments-report-${nowStamp}.pdf`);
        });
    }

    const salesEditBtn = document.getElementById('toggleSalesEditBtn');
    if (salesEditBtn) {
        salesEditBtn.addEventListener('click', () => {
            salesEditMode = !salesEditMode;
            salesEditBtn.innerHTML = salesEditMode
                ? '<i class="fa-solid fa-check"></i> Save Data'
                : '<i class="fa-solid fa-pen-to-square"></i> Edit Data';
            if (!salesEditMode) {
                const inputs = document.querySelectorAll('.sales-edit-input');
                inputs.forEach(input => {
                    const day = parseInt(input.getAttribute('data-day'), 10);
                    const row = salesData.find(item => item.day === day);
                    if (row) {
                        const newValue = parseInt(input.value, 10);
                        row.amount = Number.isFinite(newValue) && newValue >= 0 ? newValue : row.amount;
                    }
                });
                renderSalesData();
            } else {
                renderSalesData();
            }
        });
    }

    const csvBtn = document.getElementById('downloadCsvBtn');
    if (csvBtn) {
        csvBtn.addEventListener('click', () => {
            if (!salesData.length) generateSalesData();
            const lines = ['Day,Income'];
            salesData.forEach(row => lines.push(`${row.day},${row.amount}`));
            downloadFile(lines.join('\n'), 'monthly-sales.csv', 'text/csv;charset=utf-8;');
        });
    }

    const pdfBtn = document.getElementById('downloadPdfBtn');
    if (pdfBtn) {
        pdfBtn.addEventListener('click', () => {
            if (!salesData.length) generateSalesData();
            const lines = [
                ...salesData.map(row => `Day ${row.day}: Rs ${row.amount}`),
                '-----------------------',
                `Total: Rs ${salesData.reduce((sum, row) => sum + row.amount, 0)}`
            ];
            generatePdfReport('Monthly Sales Report', lines, `monthly-sales-report-${nowStamp}.pdf`);
        });
    }

    function generatePdfReport(title, lines, fileName) {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert('PDF library failed to load. Please refresh and try again.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        let y = 20;

        doc.setFontSize(16);
        doc.text('Vijay Kirana Store', 14, y);
        y += 8;
        doc.setFontSize(13);
        doc.text(title, 14, y);
        y += 10;
        doc.setFontSize(10);

        lines.forEach(line => {
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
            doc.text(String(line), 14, y);
            y += 6;
        });

        doc.save(fileName);
    }

    function downloadFile(content, fileName, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // ---- Customers Generator & Pagination ----
    const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Rohan', 'Amit', 'Sunil', 'Rajesh', 'Suresh', 'Priya', 'Neha', 'Pooja', 'Anjali', 'Sneha', 'Kiran', 'Ramesh', 'Sanjay', 'Vikram', 'Rahul', 'Arjun', 'Kunal'];
    const lastNames = ['Sharma', 'Patil', 'Jadhav', 'Deshmukh', 'Joshi', 'Kulkarni', 'Singh', 'Gupta', 'Kumar', 'Verma', 'Mishra', 'Chauhan', 'Bhat', 'Nair', 'Menon', 'Iyer'];
    const cities = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad'];
    
    let allCustomers = [];
    for(let i=0; i<120; i++) {
        const fname = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lname = lastNames[Math.floor(Math.random() * lastNames.length)];
        const isPaid = Math.random() > 0.4; // 60% paid
        allCustomers.push({
            id: `c_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
            name: `${fname} ${lname}`,
            phone: '+91 9' + Math.floor(100000000 + Math.random() * 900000000),
            address: cities[Math.floor(Math.random() * cities.length)],
            paid: isPaid,
            amount: isPaid ? 0 : Math.floor(Math.random() * 2000) + 100
        });
    }

    let currentPage = 1;
    const itemsPerPage = 15;

    function renderCustomersPage(page) {
        const tbody = document.getElementById('customersTableBody');
        if(!tbody) return;
        tbody.innerHTML = '';
        
        const start = (page - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const pageItems = allCustomers.slice(start, end);

        pageItems.forEach(c => {
            const tr = document.createElement('tr');
            const statusHtml = c.paid 
                ? `<span class="status paid">Paid</span>` 
                : `<span class="status pending">₹${c.amount} Pending</span>`;
            
            tr.innerHTML = `
                <td>
                    <div class="td-user">
                        <img src="https://ui-avatars.com/api/?name=${c.name.replace(' ','+')}&background=f1f5f9&color=64748b" alt="Av">
                        <span>${c.name}</span>
                    </div>
                </td>
                <td>${c.phone}</td>
                <td>${c.address}</td>
                <td>${statusHtml}</td>
                <td><button class="btn btn-outline btn-delete-customer" data-customer-id="${c.id}"><i class="fa-solid fa-trash"></i> Remove</button></td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.btn-delete-customer').forEach(btn => {
            btn.addEventListener('click', () => {
                const customerId = btn.getAttribute('data-customer-id');
                allCustomers = allCustomers.filter(c => c.id !== customerId);
                const totalPages = Math.max(1, Math.ceil(allCustomers.length / itemsPerPage));
                if (currentPage > totalPages) {
                    currentPage = totalPages;
                }
                renderCustomersPage(currentPage);
            });
        });

        document.getElementById('pageIndicator').innerText = `Page ${page} of ${Math.ceil(allCustomers.length / itemsPerPage)}`;
        document.getElementById('prevPageBtn').disabled = page === 1;
        document.getElementById('nextPageBtn').disabled = page === Math.ceil(allCustomers.length / itemsPerPage);
    }

    if(document.getElementById('customersTableBody')) {
        renderCustomersPage(1);

        document.getElementById('prevPageBtn').addEventListener('click', () => {
            if(currentPage > 1) {
                currentPage--;
                renderCustomersPage(currentPage);
            }
        });
        document.getElementById('nextPageBtn').addEventListener('click', () => {
            if(currentPage < Math.ceil(allCustomers.length / itemsPerPage)) {
                currentPage++;
                renderCustomersPage(currentPage);
            }
        });
    }

    const addCustomerBtn = document.getElementById('addCustomerBtn');
    const saveCustomerBtn = document.getElementById('saveCustomerBtn');
    if (addCustomerBtn) {
        addCustomerBtn.addEventListener('click', () => {
            document.getElementById('newCustomerName').value = '';
            document.getElementById('newCustomerPhone').value = '';
            document.getElementById('newCustomerAddress').value = '';
            document.getElementById('newCustomerStatus').value = 'paid';
            document.getElementById('newCustomerPendingAmount').value = '';
            openModal('customerModal');
        });
    }

    if (saveCustomerBtn) {
        saveCustomerBtn.addEventListener('click', () => {
            const name = document.getElementById('newCustomerName').value.trim();
            const phone = document.getElementById('newCustomerPhone').value.trim();
            const address = document.getElementById('newCustomerAddress').value.trim();
            const status = document.getElementById('newCustomerStatus').value;
            const pendingInput = parseInt(document.getElementById('newCustomerPendingAmount').value, 10);
            const pendingAmount = Number.isFinite(pendingInput) ? Math.max(0, pendingInput) : 0;

            if (!name || !/^\d{10}$/.test(phone) || !address) {
                alert('Please enter valid name, 10-digit phone, and address.');
                return;
            }

            const isPaid = status === 'paid' ? true : pendingAmount === 0;
            allCustomers.unshift({
                id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                name,
                phone: `+91 ${phone}`,
                address,
                paid: isPaid,
                amount: isPaid ? 0 : pendingAmount || 100
            });

            currentPage = 1;
            renderCustomersPage(currentPage);
            closeModal();
        });
    }

    // ---- Global Search (current visible section) ----
    function runGlobalSearch(query) {
        const activeSection = document.querySelector('.page-section.active');
        if (!activeSection) return;
        const q = query.trim().toLowerCase();

        const rows = activeSection.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            row.style.display = !q || text.includes(q) ? '' : 'none';
        });

        const productCards = activeSection.querySelectorAll('.product-card, .supplier-card');
        productCards.forEach(card => {
            const text = card.innerText.toLowerCase();
            card.style.display = !q || text.includes(q) ? '' : 'none';
        });
    }

    if (globalSearchInput) {
        globalSearchInput.addEventListener('input', (e) => {
            runGlobalSearch(e.target.value);
        });
    }
});
