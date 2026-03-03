// Создаётся переменная controller для хранения объекта AbortController
let controller = null;

// Определяется асинхронная функция searchProducts
async function searchProducts(query) {
    // При каждом новом вызове предыдущий запрос отменяется через abort()
    if (controller) {
        controller.abort();
    }
    
    // Создаётся новый AbortController перед каждым fetch-запросом
    controller = new AbortController();
    
    try {
        // Выполняется http-запрос к dummyjson.com с переданным поисковым запросом и лимитом 5 товаров
        const response = await fetch(
            `https://dummyjson.com/products/search?q=${query}&limit=5`,
            { signal: controller.signal }
        );
        
        const data = await response.json();
        
        // Если запрос успешно завершился, в консоль выводится массив названий найденных продуктов
        console.log('Результаты:', data.products.map(p => p.title));
        
    } catch (error) {
        // При ошибке (кроме отмены запроса) в консоль выводится сообщение об ошибке
        if (error.name === 'AbortError') {
            console.log('Запрос отменён:', query);
        } else {
            console.error('Ошибка:', error);
        }
    }
}

// Определяется функция debounce
function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

// Создаётся debounced-версия функции searchProducts с задержкой 700 мс
const debouncedSearch = debounce(searchProducts, 700);

// Демонстрация последовательных вызовов
debouncedSearch('phone');  // запланируется через 700 мс
setTimeout(() => {
    debouncedSearch('smart');  // предыдущий таймер очищается, новый планируется через 700 мс
}, 200);
setTimeout(() => {
    debouncedSearch('laptop');  // снова сбрасывается таймер
}, 400);
setTimeout(() => {
    debouncedSearch('headphones');  // предыдущие запросы отменены, планируется только этот
}, 1200);