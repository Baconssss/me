// Получаем элементы
const display = document.getElementById('display');
const history = document.getElementById('history');

// Текущее выражение
let currentExpression = '';
let lastResult = null;
let shouldResetDisplay = false;

// Добавление цифры
function appendNumber(num) {
    if (shouldResetDisplay) {
        currentExpression = '';
        shouldResetDisplay = false;
    }
    
    // Проверка на множественные нули в начале
    if (num === '0' && currentExpression === '0') return;
    
    // Заменяем начальный ноль (кроме десятичных дробей)
    if (currentExpression === '0' && num !== '.') {
        currentExpression = num;
    } else {
        currentExpression += num;
    }
    
    updateDisplay();
}

// Добавление оператора
function appendOperator(op) {
    if (shouldResetDisplay) {
        currentExpression = lastResult ? lastResult.toString() : '';
        shouldResetDisplay = false;
    }
    
    // Заменяем последний оператор, если он есть
    const lastChar = currentExpression.slice(-1);
    const operators = ['+', '-', '*', '/', '%'];
    
    if (operators.includes(lastChar)) {
        currentExpression = currentExpression.slice(0, -1) + op;
    } else if (currentExpression !== '' || op === '-') {
        currentExpression += op;
    }
    
    updateDisplay();
}

// Очистка всего
function clearAll() {
    currentExpression = '';
    history.textContent = '';
    shouldResetDisplay = false;
    updateDisplay();
}

// Удаление последнего символа
function deleteLast() {
    if (shouldResetDisplay) {
        clearAll();
        return;
    }
    currentExpression = currentExpression.slice(0, -1);
    updateDisplay();
}

// Вычисление результата
function calculate() {
    if (currentExpression === '') return;
    
    try {
        // Сохраняем историю
        history.textContent = currentExpression + ' =';
        
        // Безопасное вычисление
        // Заменяем % на /100 для корректной работы
        let expression = currentExpression.replace(/(\d+)%/g, '($1/100)');
        
        // Вычисляем
        const result = Function('"use strict"; return (' + expression + ')')();
        
        // Проверка на ошибки
        if (!isFinite(result)) {
            throw new Error('Division by zero');
        }
        
        // Форматируем результат (максимум 10 знаков после запятой)
        const formattedResult = parseFloat(result.toFixed(10));
        
        currentExpression = formattedResult.toString();
        lastResult = formattedResult;
        shouldResetDisplay = true;
        updateDisplay();
        
    } catch (error) {
        currentExpression = 'Ошибка';
        shouldResetDisplay = true;
        updateDisplay();
        
        setTimeout(() => {
            clearAll();
        }, 1500);
    }
}

// Обновление дисплея
function updateDisplay() {
    display.value = currentExpression || '0';
    
    // Автоматическая прокрутка вправо для длинных чисел
    display.scrollLeft = display.scrollWidth;
}

// Поддержка клавиатуры
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    // Цифры
    if (key >= '0' && key <= '9') {
        event.preventDefault();
        appendNumber(key);
    }
    // Операторы
    else if (['+', '-', '*', '/', '%'].includes(key)) {
        event.preventDefault();
        appendOperator(key);
    }
    // Enter или = для вычисления
    else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    }
    // Escape или C для очистки
    else if (key === 'Escape' || key === 'c' || key === 'C') {
        event.preventDefault();
        clearAll();
    }
    // Backspace для удаления
    else if (key === 'Backspace') {
        event.preventDefault();
        deleteLast();
    }
    // Точка или запятая для десятичных
    else if (key === '.' || key === ',') {
        event.preventDefault();
        appendNumber('.');
    }
});

// Инициализация
updateDisplay();