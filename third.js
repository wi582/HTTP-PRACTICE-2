// Определяется асинхронная функция fetchWithRetry
async function fetchWithRetry(url, retries = 3, delay = 800) {
    // Запускается цикл от 1 до количества попыток
    for (let attempt = 1; attempt <= retries; attempt++) {
        // На каждой итерации выводится номер текущей попытки
        console.log(`Попытка ${attempt} из ${retries}`);
        
        try {
            // Выполняется fetch-запрос к указанному url
            const response = await fetch(url);
            
            // Если ответ пришёл с кодом ≥ 500 (серверная ошибка) и это не последняя попытка
            if (response.status >= 500 && attempt < retries) {
                // Выводится предупреждение
                console.log(`Серверная ошибка ${response.status}, повтор через ${delay * attempt}мс...`);
                // Делается пауза перед следующей попыткой (длительность растёт)
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
                continue;
            }
            
            // Если статус ответа не ok и это не серверная ошибка (например 4xx)
            if (!response.ok) {
                // Сразу выбрасывается ошибка
                throw new Error(`HTTP ошибка! Статус: ${response.status}`);
            }
            
            // При успешном ответе данные парсятся как json и возвращаются
            const data = await response.json();
            console.log('Успех на попытке', attempt);
            return data;
            
        } catch (error) {
            // Если во время fetch или парсинга произошла ошибка
            console.log(`Ошибка: ${error.message}`);
            
            // Если попытки ещё остались
            if (attempt < retries) {
                console.log(`Повтор через ${delay * attempt}мс...`);
                // Делается пауза
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            } else {
                // Если закончились все попытки
                console.log('Все попытки исчерпаны');
                throw error;  // Ошибка пробрасывается дальше
            }
        }
    }
}

// Вызывается fetchWithRetry с url, который отвечает через 1500 мс
fetchWithRetry('https://dummyjson.com/products?delay=1500&limit=3', 3, 800)
    .then(data => {
        // При успехе выводится количество полученных продуктов
        console.log('Получено продуктов:', data.products.length);
    })
    .catch(error => {
        // При окончательной ошибке выводится финальное сообщение
        console.log('Финальная ошибка:', error.message);
    });