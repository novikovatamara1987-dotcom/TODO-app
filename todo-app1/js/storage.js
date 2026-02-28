// Модуль для работы с веб-хранилищами браузера

// Константы для ключей хранилища (предотвращают опечатки)
const STORAGE_KEYS = {
    TASKS: 'todo_app_tasks',        // Ключ для задач в LocalStorage
    FILTER: 'todo_app_filter'       // Ключ для фильтра в SessionStorage
};

/**
 * Загрузка задач из LocalStorage
 * @returns {Array} - Массив задач из хранилища или пустой массив
 */
export const loadTasks = () => {
    try {
        // Получаем данные из LocalStorage
        const storedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
        
        // Если задачи есть, парсим JSON, иначе возвращаем пустой массив
        return storedTasks ? JSON.parse(storedTasks) : [];
    } catch (error) {
        console.error('Ошибка при загрузке задач из хранилища:', error);
        return [];
    }
};

/**
 * Сохранение задач в LocalStorage
 * @param {Array} tasks - Массив задач для сохранения
 */
export const saveTasks = (tasks) => {
    try {
        // Преобразуем массив задач в JSON-строку и сохраняем
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (error) {
        console.error('Ошибка при сохранении задач в хранилище:', error);
    }
};

/**
 * Загрузка текущего фильтра из SessionStorage
 * @returns {string} - Значение фильтра ('all', 'active', 'completed')
 */
export const loadFilter = () => {
    try {
        // Получаем фильтр из SessionStorage
        const savedFilter = sessionStorage.getItem(STORAGE_KEYS.FILTER);
        
        // Если фильтр есть, возвращаем его, иначе 'all' по умолчанию
        return savedFilter || 'all';
    } catch (error) {
        console.error('Ошибка при загрузке фильтра:', error);
        return 'all';
    }
};

/**
 * Сохранение фильтра в SessionStorage
 * @param {string} filter - Значение фильтра для сохранения
 */
export const saveFilter = (filter) => {
    try {
        // Сохраняем фильтр в SessionStorage
        sessionStorage.setItem(STORAGE_KEYS.FILTER, filter);
    } catch (error) {
        console.error('Ошибка при сохранении фильтра:', error);
    }
};