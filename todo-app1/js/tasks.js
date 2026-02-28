// Модуль для управления состоянием списка задач

// Приватная переменная для хранения задач (инкапсуляция)
let tasks = [];

/**
 * Функция для инициализации задач начальными данными
 * @param {Array} initialTasks - Начальный массив задач
 */
export const initializeTasks = (initialTasks) => {
    // Используем spread-оператор для копирования массива
    tasks = [...initialTasks];
};

/**
 * Функция для получения всех задач
 * @returns {Array} - Массив всех задач
 */
export const getTasks = () => [...tasks];

/**
 * Функция для добавления новой задачи
 * @param {string} text - Текст задачи
 * @param {string} priority - Приоритет задачи (low, medium, high)
 */
export const addTask = (text, priority = 'medium') => {
    // Создаем объект новой задачи
    const newTask = {
        id: Date.now().toString(), // Уникальный идентификатор на основе времени
        text: text.trim(), // Текст с удаленными лишними пробелами
        completed: false, // По умолчанию задача не выполнена
        priority: priority, // Выбранный приоритет
        createdAt: new Date().toISOString() // Дата создания в ISO формате
    };
    
    // Добавляем задачу в конец массива
    tasks.push(newTask);
};

/**
 * Функция для обновления приоритета задачи
 * @param {string} id - Идентификатор задачи
 * @param {string} newPriority - Новый приоритет
 */
export const updateTaskPriority = (id, newPriority) => {
    // Ищем задачу по идентификатору
    const task = tasks.find(t => t.id === id);
    if (task) {
        // Если задача найдена, обновляем приоритет
        task.priority = newPriority;
    }
};

/**
 * Функция для переключения статуса выполнения задачи
 * @param {string} id - Идентификатор задачи
 */
export const toggleTask = (id) => {
    // Ищем задачу по идентификатору
    const task = tasks.find(t => t.id === id);
    if (task) {
        // Инвертируем статус выполнения
        task.completed = !task.completed;
    }
};

/**
 * Функция для удаления задачи по идентификатору
 * @param {string} id - Идентификатор задачи
 */
export const deleteTask = (id) => {
    // Фильтруем массив, оставляя все задачи кроме удаляемой
    tasks = tasks.filter(task => task.id !== id);
};

/**
 * Функция для удаления всех выполненных задач
 */
export const deleteCompletedTasks = () => {
    // Оставляем только невыполненные задачи
    tasks = tasks.filter(task => !task.completed);
};

/**
 * Функция для получения задач по фильтру
 * @param {string} filter - Тип фильтра ('all', 'active', 'completed')
 * @returns {Array} - Отфильтрованный массив задач
 */
export const getFilteredTasks = (filter) => {
    switch(filter) {
        case 'active':
            // Возвращаем только невыполненные задачи
            return tasks.filter(task => !task.completed);
        case 'completed':
            // Возвращаем только выполненные задачи
            return tasks.filter(task => task.completed);
        case 'all':
        default:
            // Возвращаем все задачи
            return [...tasks];
    }
};