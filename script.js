// Глобальное хранилище данных
let financialData = {};
let currentMonthKey = '';

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    loadAllData();
    initializeTabs();
    initializeMonthSelector();
    initializeButtons();
    
    // Установить текущий месяц по умолчанию
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('monthInput').value = currentMonth;
});

// Загрузка всех данных из localStorage
function loadAllData() {
    const saved = localStorage.getItem('financialData');
    if (saved) {
        financialData = JSON.parse(saved);
    }
}

// Сохранение всех данных в localStorage
function saveAllData() {
    localStorage.setItem('financialData', JSON.stringify(financialData));
}

// Инициализация вкладок
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Убрать активные классы
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            // Добавить активные классы
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Обновить содержимое при переключении
            if (targetTab === 'overview') {
                renderOverview();
            } else if (targetTab === 'charts') {
                renderCharts();
            }
        });
    });
}

// Инициализация выбора месяца
function initializeMonthSelector() {
    document.getElementById('loadMonth').addEventListener('click', () => {
        const monthInput = document.getElementById('monthInput').value;
        if (!monthInput) {
            alert('Пожалуйста, выберите месяц');
            return;
        }
        loadMonth(monthInput);
    });
}

// Загрузка данных месяца
function loadMonth(monthKey) {
    currentMonthKey = monthKey;
    
    if (!financialData[monthKey]) {
        financialData[monthKey] = {
            income: [],
            expenses: [],
            capital: {
                cushion: 0,
                investments: 0,
                bank: 0
            }
        };
    }
    
    document.getElementById('dataEntry').classList.remove('hidden');
    document.getElementById('currentMonth').textContent = formatMonthDisplay(monthKey);
    
    renderIncomeList();
    renderExpenseList();
    renderCapitalInputs();
    calculateTotals();
}

// Форматирование месяца для отображения
function formatMonthDisplay(monthKey) {
    const [year, month] = monthKey.split('-');
    const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                   'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    return `${months[parseInt(month) - 1]} ${year}`;
}

// Отрисовка списка доходов
function renderIncomeList() {
    const incomeList = document.getElementById('incomeList');
    incomeList.innerHTML = '';
    
    const data = financialData[currentMonthKey];
    data.income.forEach((item, index) => {
        const row = createItemRow(item, index, 'income');
        incomeList.appendChild(row);
    });
}

// Отрисовка списка расходов
function renderExpenseList() {
    const expenseList = document.getElementById('expenseList');
    expenseList.innerHTML = '';
    
    const data = financialData[currentMonthKey];
    data.expenses.forEach((item, index) => {
        const row = createItemRow(item, index, 'expense');
        expenseList.appendChild(row);
    });
}

// Создание строки для дохода/расхода
function createItemRow(item, index, type) {
    const row = document.createElement('div');
    row.className = 'item-row';
    
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Категория';
    nameInput.value = item.name || '';
    nameInput.addEventListener('input', (e) => {
        financialData[currentMonthKey][type === 'income' ? 'income' : 'expenses'][index].name = e.target.value;
    });
    
    const amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.placeholder = 'Сумма';
    amountInput.step = '0.01';
    amountInput.value = item.amount || '';
    amountInput.addEventListener('input', (e) => {
        financialData[currentMonthKey][type === 'income' ? 'income' : 'expenses'][index].amount = parseFloat(e.target.value) || 0;
        calculateTotals();
    });
    
    const removeBtn = document.createElement('button');
    removeBtn.textContent = '✕';
    removeBtn.className = 'btn btn-remove';
    removeBtn.addEventListener('click', () => {
        financialData[currentMonthKey][type === 'income' ? 'income' : 'expenses'].splice(index, 1);
        type === 'income' ? renderIncomeList() : renderExpenseList();
        calculateTotals();
    });
    
    row.appendChild(nameInput);
    row.appendChild(amountInput);
    row.appendChild(removeBtn);
    
    return row;
}

// Отрисовка полей капитала
function renderCapitalInputs() {
    const data = financialData[currentMonthKey];
    document.getElementById('capitalCushion').value = data.capital.cushion || 0;
    document.getElementById('capitalInvestments').value = data.capital.investments || 0;
    document.getElementById('capitalBank').value = data.capital.bank || 0;
}

// Расчет итогов
function calculateTotals() {
    const data = financialData[currentMonthKey];
    
    // Доходы
    const totalIncome = data.income.reduce((sum, item) => sum + (item.amount || 0), 0);
    document.getElementById('totalIncome').textContent = formatNumber(totalIncome);
    
    // Расходы
    const totalExpense = data.expenses.reduce((sum, item) => sum + (item.amount || 0), 0);
    document.getElementById('totalExpense').textContent = formatNumber(totalExpense);
    
    // Капитал
    const capitalCushion = parseFloat(document.getElementById('capitalCushion').value) || 0;
    const capitalInvestments = parseFloat(document.getElementById('capitalInvestments').value) || 0;
    const capitalBank = parseFloat(document.getElementById('capitalBank').value) || 0;
    const totalCapital = capitalCushion + capitalInvestments + capitalBank;
    document.getElementById('totalCapital').textContent = formatNumber(totalCapital);
}

// Форматирование числа
function formatNumber(num) {
    return new Intl.NumberFormat('ru-RU', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    }).format(num);
}

// Инициализация кнопок
function initializeButtons() {
    // Добавить доход
    document.getElementById('addIncome').addEventListener('click', () => {
        financialData[currentMonthKey].income.push({ name: '', amount: 0 });
        renderIncomeList();
    });
    
    // Добавить расход
    document.getElementById('addExpense').addEventListener('click', () => {
        financialData[currentMonthKey].expenses.push({ name: '', amount: 0 });
        renderExpenseList();
    });
    
    // Обновление капитала при изменении
    ['capitalCushion', 'capitalInvestments', 'capitalBank'].forEach(id => {
        document.getElementById(id).addEventListener('input', (e) => {
            const field = id.replace('capital', '').toLowerCase();
            const fieldMap = {
                'cushion': 'cushion',
                'investments': 'investments',
                'bank': 'bank'
            };
            financialData[currentMonthKey].capital[fieldMap[field]] = parseFloat(e.target.value) || 0;
            calculateTotals();
        });
    });
    
    // Сохранить данные
    document.getElementById('saveData').addEventListener('click', () => {
        saveAllData();
        alert('✅ Данные успешно сохранены!');
    });
    
    // Удалить месяц
    document.getElementById('deleteMonth').addEventListener('click', () => {
        if (confirm(`Вы уверены, что хотите удалить данные за ${formatMonthDisplay(currentMonthKey)}?`)) {
            delete financialData[currentMonthKey];
            saveAllData();
            document.getElementById('dataEntry').classList.add('hidden');
            alert('✅ Месяц удален');
        }
    });
    
    // Экспорт CSV
    document.getElementById('exportCSV').addEventListener('click', exportToCSV);
    
    // Импорт CSV
    document.getElementById('importCSV').addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });
    
    document.getElementById('fileInput').addEventListener('change', importFromCSV);
}

// Отрисовка обзора
function renderOverview() {
    const container = document.getElementById('overviewTable');
    
    const months = Object.keys(financialData).sort().reverse();
    
    if (months.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #6c757d;">Нет данных для отображения</p>';
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Месяц</th>
                    <th>Доходы</th>
                    <th>Расходы</th>
                    <th>Баланс</th>
                    <th>Подушка</th>
                    <th>Инвестиции</th>
                    <th>Счета</th>
                    <th>Всего капитал</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    months.forEach(monthKey => {
        const data = financialData[monthKey];
        const totalIncome = data.income.reduce((sum, item) => sum + (item.amount || 0), 0);
        const totalExpense = data.expenses.reduce((sum, item) => sum + (item.amount || 0), 0);
        const balance = totalIncome - totalExpense;
        const totalCapital = (data.capital.cushion || 0) + (data.capital.investments || 0) + (data.capital.bank || 0);
        
        const balanceClass = balance >= 0 ? 'positive' : 'negative';
        
        html += `
            <tr>
                <td><strong>${formatMonthDisplay(monthKey)}</strong></td>
                <td>${formatNumber(totalIncome)} ₽</td>
                <td>${formatNumber(totalExpense)} ₽</td>
                <td class="${balanceClass}">${balance >= 0 ? '+' : ''}${formatNumber(balance)} ₽</td>
                <td>${formatNumber(data.capital.cushion || 0)} ₽</td>
                <td>${formatNumber(data.capital.investments || 0)} ₽</td>
                <td>${formatNumber(data.capital.bank || 0)} ₽</td>
                <td><strong>${formatNumber(totalCapital)} ₽</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Переменные для хранения графиков
let incomeExpenseChart = null;
let capitalChart = null;
let balanceChart = null;

// Отрисовка графиков
function renderCharts() {
    const months = Object.keys(financialData).sort();
    
    if (months.length === 0) {
        document.querySelector('.charts-container').innerHTML = 
            '<p style="text-align: center; padding: 40px; color: #6c757d;">Нет данных для построения графиков</p>';
        return;
    }
    
    const labels = months.map(m => formatMonthDisplay(m));
    const incomeData = [];
    const expenseData = [];
    const capitalCushionData = [];
    const capitalInvestmentsData = [];
    const capitalBankData = [];
    const totalCapitalData = [];
    const balanceData = [];
    
    months.forEach(monthKey => {
        const data = financialData[monthKey];
        const totalIncome = data.income.reduce((sum, item) => sum + (item.amount || 0), 0);
        const totalExpense = data.expenses.reduce((sum, item) => sum + (item.amount || 0), 0);
        const totalCapital = (data.capital.cushion || 0) + (data.capital.investments || 0) + (data.capital.bank || 0);
        
        incomeData.push(totalIncome);
        expenseData.push(totalExpense);
        capitalCushionData.push(data.capital.cushion || 0);
        capitalInvestmentsData.push(data.capital.investments || 0);
        capitalBankData.push(data.capital.bank || 0);
        totalCapitalData.push(totalCapital);
        balanceData.push(totalIncome - totalExpense);
    });
    
    // Уничтожить старые графики
    if (incomeExpenseChart) incomeExpenseChart.destroy();
    if (capitalChart) capitalChart.destroy();
    if (balanceChart) balanceChart.destroy();
    
    // График доходов и расходов
    const ctx1 = document.getElementById('incomeExpenseChart').getContext('2d');
    incomeExpenseChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Доходы',
                    data: incomeData,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Расходы',
                    data: expenseData,
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // График капитала
    const ctx2 = document.getElementById('capitalChart').getContext('2d');
    capitalChart = new Chart(ctx2, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Финансовая подушка',
                    data: capitalCushionData,
                    borderColor: '#ffc107',
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Инвестиции',
                    data: capitalInvestmentsData,
                    borderColor: '#17a2b8',
                    backgroundColor: 'rgba(23, 162, 184, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Банковские счета',
                    data: capitalBankData,
                    borderColor: '#6610f2',
                    backgroundColor: 'rgba(102, 16, 242, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Общий капитал',
                    data: totalCapitalData,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // График баланса
    const ctx3 = document.getElementById('balanceChart').getContext('2d');
    balanceChart = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Баланс (Доходы - Расходы)',
                data: balanceData,
                backgroundColor: balanceData.map(val => val >= 0 ? 'rgba(40, 167, 69, 0.6)' : 'rgba(220, 53, 69, 0.6)'),
                borderColor: balanceData.map(val => val >= 0 ? '#28a745' : '#dc3545'),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Экспорт в CSV
function exportToCSV() {
    const months = Object.keys(financialData).sort();
    
    if (months.length === 0) {
        alert('Нет данных для экспорта');
        return;
    }
    
    let csv = 'Месяц,Доходы,Расходы,Баланс,Подушка,Инвестиции,Счета,Всего капитал\n';
    
    months.forEach(monthKey => {
        const data = financialData[monthKey];
        const totalIncome = data.income.reduce((sum, item) => sum + (item.amount || 0), 0);
        const totalExpense = data.expenses.reduce((sum, item) => sum + (item.amount || 0), 0);
        const balance = totalIncome - totalExpense;
        const totalCapital = (data.capital.cushion || 0) + (data.capital.investments || 0) + (data.capital.bank || 0);
        
        csv += `${formatMonthDisplay(monthKey)},${totalIncome},${totalExpense},${balance},${data.capital.cushion || 0},${data.capital.investments || 0},${data.capital.bank || 0},${totalCapital}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `финансы_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Импорт из CSV
function importFromCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const text = e.target.result;
            const lines = text.split('\n');
            
            // Пропустить заголовок
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                const parts = line.split(',');
                if (parts.length < 8) continue;
                
                // Парсинг данных (это упрощенный импорт)
                // В реальности нужна более сложная логика
                alert('Импорт CSV - базовая функция. Для полного импорта используйте JSON backup.');
            }
        } catch (error) {
            alert('Ошибка при импорте файла: ' + error.message);
        }
    };
    reader.readAsText(file);
}
