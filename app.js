/**
 * FlowFinance Application Controller Engine
 * Constructed using defensive scoping strategies.
 */
(function () {
    'use strict';

    // Application Memory Space Capsule
    let state = {
        transactions: [],
        isEditing: false,
        currentEditId: null
    };

    // Cached Global DOM Registry Node Mapping
    const DOM = {
        balance: document.getElementById('total-balance'),
        income: document.getElementById('total-income'),
        expense: document.getElementById('total-expense'),
        savings: document.getElementById('total-savings'),
        savingsRate: document.getElementById('savings-rate'),
        list: document.getElementById('transaction-list'),
        form: document.getElementById('transaction-form'),
        emptyState: document.getElementById('empty-state'),
        textInput: document.getElementById('text'),
        amountInput: document.getElementById('amount'),
        categoryInput: document.getElementById('category'),
        formTitle: document.getElementById('form-title'),
        submitBtn: document.getElementById('submit-btn'),
        cancelBtn: document.getElementById('cancel-btn'),
        monthlySummary: document.getElementById('monthly-summary-container')
    };

    /**
     * Initializes Core Pipeline Components
     */
    function init() {
        loadLocalStorageData();
        registerEventBindings();
        renderApp();
    }

    /**
     * Fault-Tolerant Storage Parsing Sequence
     */
    function loadLocalStorageData() {
        try {
            const rawData = localStorage.getItem('flow_finance_ledger');
            state.transactions = rawData ? JSON.parse(rawData) : [];
            
            // Structural verification assertion check
            if (!Array.isArray(state.transactions)) {
                console.warn("Storage structure mismatch parsed. Purging invalid state layer.");
                state.transactions = [];
            }
        } catch (exception) {
            console.error("Storage intercept block error state verified:", exception);
            state.transactions = [];
        }
    }

    function saveStateToStorage() {
        try {
            localStorage.setItem('flow_finance_ledger', JSON.stringify(state.transactions));
        } catch (exception) {
            console.error("Storage pipeline write operation exhaustion:", exception);
            alert("Local application storage quota exceeded. Operations cannot persist.");
        }
    }

    /**
     * Dynamic Engine State Mutation Logic
     */
    function commitTransaction(payload) {
        if (state.isEditing) {
            state.transactions = state.transactions.map(item => 
                item.id === state.currentEditId ? { ...item, ...payload } : item
            );
            clearFormViewUiState();
        } else {
            const newRecord = {
                id: generateSecureUUID(),
                timestamp: new Date().toISOString(),
                ...payload
            };
            state.transactions.push(newRecord);
        }

        saveStateToStorage();
        renderApp();
        DOM.form.reset();
    }

    function deleteTransaction(id) {
        if (state.isEditing && state.currentEditId === id) {
            alert("Operational Fault: Selection entry is locked in edit frame state.");
            return;
        }

        state.transactions = state.transactions.filter(t => t.id !== id);
        saveStateToStorage();
        renderApp();
    }

    function populateFormForEdit(id) {
        const targetRecord = state.transactions.find(t => t.id === id);
        if (!targetRecord) return;

        state.isEditing = true;
        state.currentEditId = id;

        DOM.textInput.value = targetRecord.text;
        DOM.amountInput.value = targetRecord.amount;
        DOM.categoryInput.value = targetRecord.category;
        
        const radioSelector = document.querySelector(`input[name="type"][value="${targetRecord.type}"]`);
        if (radioSelector) radioSelector.checked = true;

        DOM.formTitle.innerText = "Modify Transaction Context";
        DOM.submitBtn.innerText = "Commit Adjustments";
        DOM.cancelBtn.classList.remove('hidden');
        DOM.textInput.focus();
    }

    /**
     * Viewport Rendering Component Layer
     */
    function renderApp() {
        // High efficiency state collection reduction loop
        const metrics = state.transactions.reduce((acc, current) => {
            if (current.type === 'income') {
                acc.income += current.amount;
            } else {
                acc.expense += current.amount;
            }
            return acc;
        }, { income: 0, expense: 0 });

        const computedBalance = metrics.income - metrics.expense;
        const computedSavings = metrics.income > metrics.expense ? metrics.income - metrics.expense : 0;
        const computedSavingsRate = metrics.income > 0 ? Math.round((computedSavings / metrics.income) * 100) : 0;

        // Numeric string injection to eliminate JavaScript precision drift irregularities
        DOM.balance.innerText = (computedBalance < 0 ? '-' : '') + '$' + Math.abs(computedBalance).toFixed(2);
        DOM.income.innerText = '$' + metrics.income.toFixed(2);
        DOM.expense.innerText = '$' + metrics.expense.toFixed(2);
        DOM.savings.innerText = '$' + computedSavings.toFixed(2);
        DOM.savingsRate.innerText = `${computedSavingsRate}% Savings Efficiency`;

        DOM.list.innerHTML = '';

        if (state.transactions.length === 0) {
            DOM.emptyState.classList.remove('hidden');
        } else {
            DOM.emptyState.classList.add('hidden');

            // Normalized chronological list projection engine
            [...state.transactions]
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .forEach(t => {
                    const li = document.createElement('li');
                    li.className = `transaction-item ${t.type}`;
                    
                    li.innerHTML = `
                        <div class="item-info">
                            <h4>${escapeOutputHTML(t.text)}</h4>
                            <span>${escapeOutputHTML(t.category)}</span>
                        </div>
                        <div class="item-value">
                            <span class="amount-display">${t.type === 'income' ? '+' : '-'}$ ${t.amount.toFixed(2)}</span>
                            <div class="actions">
                                <button class="btn-icon edit-action" aria-label="Edit item">✏️</button>
                                <button class="btn-icon delete-action" aria-label="Delete item">✕</button>
                            </div>
                        </div>
                    `;

                    li.querySelector('.edit-action').addEventListener('click', () => populateFormForEdit(t.id));
                    li.querySelector('.delete-action').addEventListener('click', () => deleteTransaction(t.id));

                    DOM.list.appendChild(li);
                });
        }

        renderMonthlySummary();
    }

    function renderMonthlySummary() {
        DOM.monthlySummary.innerHTML = '';
        const runRateGroups = {};

        state.transactions.forEach(t => {
            const dateInstance = new Date(t.timestamp);
            if (isNaN(dateInstance.getTime())) return;

            const monthLabelToken = dateInstance.toLocaleString('default', { month: 'short', year: 'numeric' });
            
            if (!runRateGroups[monthLabelToken]) {
                runRateGroups[monthLabelToken] = { income: 0, expense: 0 };
            }
            runRateGroups[monthLabelToken][t.type] += t.amount;
        });

        const timelineKeys = Object.keys(runRateGroups);
        if (timelineKeys.length === 0) {
            DOM.monthlySummary.innerHTML = '<p class="empty-state">No timeline metrics historical records generated.</p>';
            return;
        }

        timelineKeys.forEach(month => {
            const metricsObj = runRateGroups[month];
            const divRow = document.createElement('div');
            divRow.className = 'summary-row-item';
            divRow.innerHTML = `
                <span class="month-label">${month}</span>
                <div class="row-metrics">
                    <span class="m-inc">+$${metricsObj.income.toFixed(2)}</span>
                    <span class="m-exp">-$${metricsObj.expense.toFixed(2)}</span>
                </div>
            `;
            DOM.monthlySummary.appendChild(divRow);
        });
    }

    /**
     * Strict Interface Input Intercept Validation Logic
     */
    function processFormSubmission(event) {
        event.preventDefault();
        
        let submittalsAreValid = true;
        const descriptionRaw = DOM.textInput.value.trim();
        const numericAmountRaw = parseFloat(DOM.amountInput.value);
        const categorySelected = DOM.categoryInput.value;
        const operationalTypeVector = document.querySelector('input[name="type"]:checked').value;

        if (!descriptionRaw || descriptionRaw.length > 50) {
            toggleInputErrorVisualState(DOM.textInput, true);
            submittalsAreValid = false;
        } else {
            toggleInputErrorVisualState(DOM.textInput, false);
        }

        if (isNaN(numericAmountRaw) || numericAmountRaw <= 0) {
            toggleInputErrorVisualState(DOM.amountInput, true);
            submittalsAreValid = false;
        } else {
            toggleInputErrorVisualState(DOM.amountInput, false);
        }

        if (!categorySelected) {
            toggleInputErrorVisualState(DOM.categoryInput, true);
            submittalsAreValid = false;
        } else {
            toggleInputErrorVisualState(DOM.categoryInput, false);
        }

        if (!submittalsAreValid) return;

        commitTransaction({
            text: descriptionRaw,
            amount: numericAmountRaw,
            type: operationalTypeVector,
            category: categorySelected
        });
    }

    function toggleInputErrorVisualState(domInputElement, setsActiveState) {
        const structuralFrame = domInputElement.parentElement;
        if (setsActiveState) {
            structuralFrame.classList.add('invalid-state');
        } else {
            structuralFrame.classList.remove('invalid-state');
        }
    }

    function clearFormViewUiState() {
        state.isEditing = false;
        state.currentEditId = null;
        DOM.formTitle.innerText = "Transaction Management";
        DOM.submitBtn.innerText = "Commit Entry";
        DOM.cancelBtn.classList.add('hidden');
        DOM.form.reset();
        
        toggleInputErrorVisualState(DOM.textInput, false);
        toggleInputErrorVisualState(DOM.amountInput, false);
        toggleInputErrorVisualState(DOM.categoryInput, false);
    }

    function registerEventBindings() {
        DOM.form.addEventListener('submit', processFormSubmission);
        DOM.cancelBtn.addEventListener('click', clearFormViewUiState);
    }

    /**
     * Cryptographically secure Variant v4 UUID fallback generator standard
     */
    function generateSecureUUID() {
        return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
            (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        );
    }

    /**
     * Cross-site script vector sanitizer implementation
     */
    function escapeOutputHTML(stringNode) {
        return stringNode
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    document.addEventListener('DOMContentLoaded', init);
})();