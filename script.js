// --- STATE MANAGEMENT ---
let filters = {
    positions: Array(10).fill(null),
    desired: [],
    undesired: [],
    sum: '',
    carrier: '',
    type: '',
    price: ''
};
let currentPage = 1;
let itemsPerPage = 12;

// --- DOM ELEMENTS ---
const desiredContainer = document.getElementById('desired-nums-container');
const undesiredContainer = document.getElementById('undesired-nums-container');
const resultsGrid = document.getElementById('results-grid');
const noResultsDiv = document.getElementById('no-results');
const resultsCountDiv = document.getElementById('results-count');
const paginationContainer = document.getElementById('pagination-container');

// --- FUNCTIONS ---
function populateSumFilter() {
    const sumFilter = document.getElementById('sum-filter');
    sumFilter.innerHTML = '<option value="">ทั้งหมด</option>'; // Keep/add the "All" option

    // Define ranges based on data analysis
    const ranges = [
        { label: 'ผลรวมน้อยกว่า 40', value: '0-39' },
        { label: 'ผลรวม 40-49', value: '40-49' },
        { label: 'ผลรวม 50-59', value: '50-59' },
        { label: 'ผลรวม 60+', value: '60-999' }
    ];

    ranges.forEach(range => {
        const option = document.createElement('option');
        option.value = range.value;
        option.textContent = range.label;
        sumFilter.appendChild(option);
    });
}


// FIX: Corrected phone number formatting to XXX-XXX-XXXX
function formatPhoneNumber(numStr) {
    return `${numStr.substring(0,3)}-${numStr.substring(3,6)}-${numStr.substring(6)}`;
}

function createNumberButtons() {
    for (let i = 0; i <= 9; i++) {
        const btnClasses = 'num-btn w-7 h-7 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-medium cursor-pointer transition-all ease-in-out border-2 border-transparent bg-gray-200 text-gray-800';
        
        const dBtn = document.createElement('button');
        dBtn.textContent = i;
        dBtn.className = `${btnClasses} desired`;
        dBtn.dataset.num = i;
        dBtn.addEventListener('click', () => toggleNumberSelection(i, 'desired'));
        desiredContainer.appendChild(dBtn);

        const uBtn = document.createElement('button');
        uBtn.textContent = i;
        uBtn.className = `${btnClasses} undesired`;
        uBtn.dataset.num = i;
        uBtn.addEventListener('click', () => toggleNumberSelection(i, 'undesired'));
        undesiredContainer.appendChild(uBtn);
    }
}

function toggleNumberSelection(num, type) {
    const isSelected = filters[type].includes(num);
    if (isSelected) {
        filters[type] = filters[type].filter(n => n !== num);
    } else {
        filters[type].push(num);
    }
    updateButtonStates();
}

function updateButtonStates() {
    for (let i = 0; i <= 9; i++) {
        const dBtn = desiredContainer.querySelector(`[data-num='${i}']`);
        const uBtn = undesiredContainer.querySelector(`[data-num='${i}']`);
        dBtn.classList.remove('selected');
        uBtn.classList.remove('selected');
        dBtn.disabled = false;
        uBtn.disabled = false;
        if (filters.desired.includes(i)) dBtn.classList.add('selected');
        if (filters.undesired.includes(i)) uBtn.classList.add('selected');
        if (filters.desired.includes(i)) uBtn.disabled = true;
        if (filters.undesired.includes(i)) dBtn.disabled = true;
    }
}

function getCarrierLogo(carrier) {
    let bgColor, textColor = 'text-white';
    switch (carrier.toUpperCase()) {
        case 'TRUE':
            bgColor = 'bg-red-600';
            break;
        case 'AIS':
            bgColor = 'bg-green-600';
            break;
        case 'DTAC':
            bgColor = 'bg-blue-600';
            break;
        default:
            bgColor = 'bg-gray-400';
    }
    return `<div class="${bgColor} ${textColor} h-6 w-16 rounded-md flex items-center justify-center text-sm font-bold">${carrier}</div>`;
}

function renderResults(numbers) {
    resultsGrid.innerHTML = '';
    if (numbers.length === 0) {
        noResultsDiv.classList.remove('hidden');
        resultsGrid.classList.add('hidden');
        resultsCountDiv.textContent = 'พบ 0 รายการ';
        paginationContainer.innerHTML = '';
        return;
    }
    noResultsDiv.classList.add('hidden');
    resultsGrid.classList.remove('hidden');
    resultsCountDiv.textContent = `พบ ${numbers.length} รายการ`;
    const paginatedNumbers = numbers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    paginatedNumbers.forEach(phone => {
        const card = `
            <div class="card flex flex-col justify-between">
                <div>
                    <div class="flex justify-between items-center mb-2">
                        ${getCarrierLogo(phone.carrier)}
                        <span class="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">ผลรวม ${phone.sum}</span>
                    </div>
                    <!-- EDIT: Adjusted font size for better responsiveness -->
                    <p class="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 text-center my-2 sm:my-4">${formatPhoneNumber(phone.number)}</p>
                </div>
                <div class="text-center">
                    <p class="text-base sm:text-lg font-bold text-[#345B56]">${phone.price.toLocaleString()} ฿</p>
                    <p class="text-xs sm:text-sm text-gray-500">${phone.type}</p>
                </div>
            </div>
        `;
        resultsGrid.innerHTML += card;
    });
}

function renderPagination(totalItems) {
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return;

    const maxVisibleButtons = 3;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisibleButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxVisibleButtons - 1);

    if (endPage - startPage + 1 < maxVisibleButtons) {
        startPage = Math.max(1, endPage - maxVisibleButtons + 1);
    }

    const createButton = (text, page, isDisabled = false, isActive = false) => {
        const btn = document.createElement('button');
        btn.innerHTML = text; // Use innerHTML for icons
        btn.disabled = isDisabled;
        btn.className = `pagination-btn ${isActive ? 'active' : 'bg-white text-gray-700 border hover:bg-gray-100'} ${isDisabled ? 'disabled' : ''}`;
        btn.addEventListener('click', () => {
            if (page) {
                currentPage = page;
                performSearch();
                window.scrollTo(0, 0);
            }
        });
        return btn;
    };

    // Previous button
    paginationContainer.appendChild(createButton('<i class="fas fa-chevron-left"></i>', currentPage - 1, currentPage === 1));

    if (startPage > 1) {
        paginationContainer.appendChild(createButton('1', 1));
        if (startPage > 2) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'pagination-ellipsis';
            paginationContainer.appendChild(ellipsis);
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationContainer.appendChild(createButton(i, i, false, i === currentPage));
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'pagination-ellipsis';
            paginationContainer.appendChild(ellipsis);
        }
        paginationContainer.appendChild(createButton(totalPages, totalPages));
    }

    // Next button
    paginationContainer.appendChild(createButton('<i class="fas fa-chevron-right"></i>', currentPage + 1, currentPage === totalPages));
}

function performSearch() {
    for (let i = 1; i <= 9; i++) {
        const input = document.getElementById(`pos-${i}`);
        filters.positions[i] = input.value || null;
    }
    filters.sum = document.getElementById('sum-filter').value;
    filters.carrier = document.getElementById('carrier-filter').value;
    filters.type = document.getElementById('type-filter').value;
    filters.price = document.getElementById('price-filter').value;

    let filteredNumbers = allPhoneNumbers.filter(phone => {
        const numberStr = phone.number;
        const searchablePart = numberStr.substring(1); 

        for (let i = 1; i < filters.positions.length; i++) {
            if (filters.positions[i] && numberStr[i] !== filters.positions[i]) return false;
        }
        
        if (filters.desired.length > 0 && !filters.desired.every(num => searchablePart.includes(String(num)))) return false;
        if (filters.undesired.length > 0 && filters.undesired.some(num => searchablePart.includes(String(num)))) return false;
        
        if(filters.carrier && phone.carrier !== filters.carrier) return false;
        if(filters.type && phone.type !== filters.type) return false;
        
        if (filters.sum) {
            const [min, max] = filters.sum.split('-').map(Number);
            if (phone.sum < min || phone.sum > max) return false;
        }

        if (filters.price) {
            if (filters.price.includes('+')) {
                const min = parseInt(filters.price, 10);
                if (phone.price < min) return false;
            } else {
                const [min, max] = filters.price.split('-').map(Number);
                if (phone.price < min || phone.price > max) return false;
            }
        }
        return true;
    });
    renderResults(filteredNumbers);
    renderPagination(filteredNumbers.length);
}

function clearFilters() {
    filters = {
        positions: Array(10).fill(null), desired: [], undesired: [],
        sum: '', carrier: '', type: '', price: ''
    };
    currentPage = 1;
    for (let i = 1; i <= 9; i++) {
        document.getElementById(`pos-${i}`).value = '';
    }
    document.getElementById('sum-filter').value = '';
    document.getElementById('carrier-filter').value = '';
    document.getElementById('type-filter').value = '';
    document.getElementById('price-filter').value = '';
    updateButtonStates();
    performSearch();
}

document.addEventListener('DOMContentLoaded', () => {
    createNumberButtons();
    populateSumFilter();
    performSearch();
    document.getElementById('search-btn').addEventListener('click', () => {
        currentPage = 1;
        performSearch();
    });
    document.getElementById('clear-btn').addEventListener('click', clearFilters);

    const itemsPerPageSelect = document.getElementById('items-per-page');
    itemsPerPageSelect.addEventListener('change', (e) => {
        itemsPerPage = parseInt(e.target.value, 10);
        currentPage = 1;
        performSearch();
    });
});
