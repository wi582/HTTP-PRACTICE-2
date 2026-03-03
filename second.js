// Определяется асинхронная функция fetchWithTimeout
async function fetchWithTimeout(url, timeoutMs) {
    // Внутри функции создаётся объект AbortController
    const controller = new AbortController();
    
    // Запускается таймер, который через timeoutMs вызывает abort()
    const timeoutId = setTimeout(() => {
        controller.abort();
    }, timeoutMs);
    
    try {
        // Выполняется fetch-запрос с привязкой сигнала отмены
        const response = await fetch(url, { signal: controller.signal });
        
        // Если запрос успевает завершиться до таймаута — таймер очищается
        clearTimeout(timeoutId);
        
        // При успешном http-ответе данные парсятся как json
        const data = await response.json();
        
        // Выводится название первого продукта или весь ответ
        if (data.products && data.products.length > 0) {
            console.log('Первый продукт:', data.products[0].title);
        } else {
            console.log('Ответ:', data);
        }
        
        return data;
        
    } catch (error) {
        // В случае любой ошибки таймер тоже очищается
        clearTimeout(timeoutId);
        
        // Если ошибка произошла из-за abort — выводится сообщение о превышении таймаута
        if (error.name === 'AbortError') {
            console.log('Превышен таймаут:', timeoutMs, 'мс');
        } else {
            // Если ошибка другая — выводится её текст
            console.error('Ошибка:', error.message);
        }
    }
}

// Первый вызов с таймаутом 5000 мс (успеет)
fetchWithTimeout('https://dummyjson.com/products?delay=2000&limit=2', 5000);

// Второй вызов с таймаутом 3000 мс (не успеет, т.к. delay=6000)
fetchWithTimeout('https://dummyjson.com/products?delay=6000&limit=2', 3000);