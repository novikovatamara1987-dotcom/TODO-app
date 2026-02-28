// Модуль для работы с сервером (JSONPlaceholder API)
// Базовый URL для запросов к API
const API_URL = 'https://jsonplaceholder.typicode.com/todos';

/**
 * Асинхронная функция для получения задач с сервера (GET-запрос)
 * @returns {Promise<Array>} - Промис с массивом задач
 */
export async function fetchTodos() {
    try {
        // Отправляем GET-запрос к API
        const response = await fetch(API_URL);
        
        // Проверяем успешность ответа
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        // Получаем данные и ограничиваем результат 10 задачами
        const data = await response.json();
        return data.slice(0, 10);
    } catch (error) {
        // Пробрасываем ошибку выше для обработки
        throw new Error(`Не удалось загрузить задачи: ${error.message}`);
    }
}

/**
 * Асинхронная функция для создания новой задачи на сервере (POST-запрос)
 * @param {Object} task - Объект задачи для создания
 * @returns {Promise<Object>} - Промис с созданной задачей
 */
export async function createTodo(task) {
    try {
        // Отправляем POST-запрос с данными новой задачи
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: task.title,
                completed: task.completed,
                userId: 1
            })
        });
        
        // Проверяем успешность ответа
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        // Возвращаем созданную задачу
        return await response.json();
    } catch (error) {
        throw new Error(`Не удалось создать задачу: ${error.message}`);
    }
}

/**
 * Асинхронная функция для частичного обновления задачи на сервере (PATCH-запрос)
 * @param {number} id - Идентификатор задачи
 * @param {Object} updates - Объект с полями для обновления
 * @returns {Promise<Object>} - Промис с обновленной задачей
 */
export async function updateTodo(id, updates) {
    try {
        // Отправляем PATCH-запрос для частичного обновления
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updates)
        });
        
        // Проверяем успешность ответа
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        // Возвращаем обновленную задачу
        return await response.json();
    } catch (error) {
        throw new Error(`Не удалось обновить задачу: ${error.message}`);
    }
}

/**
 * Асинхронная функция для удаления задачи с сервера (DELETE-запрос)
 * @param {number} id - Идентификатор задачи
 * @returns {Promise<void>}
 */
export async function deleteTodo(id) {
    try {
        // Отправляем DELETE-запрос для удаления задачи
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        // Проверяем успешность ответа
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
    } catch (error) {
        throw new Error(`Не удалось удалить задачу: ${error.message}`);
    }
}