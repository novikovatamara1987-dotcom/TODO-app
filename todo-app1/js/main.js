// Главный модуль приложения - связывает все компоненты вместе

// Импорт функций из других модулей
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api.js';
import { 
    initializeTasks, getTasks, addTask, toggleTask, deleteTask, 
    deleteCompletedTasks, getFilteredTasks, updateTaskPriority 
} from './tasks.js';
import { loadTasks, saveTasks, loadFilter, saveFilter } from './storage.js';

// ===== ЗАГРУЗКА НАЧАЛЬНЫХ ДАННЫХ =====
// Загружаем сохраненный фильтр из SessionStorage
let currentFilter = loadFilter();

// Получаем ссылки на DOM-элементы
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const taskList = document.getElementById('task-list');
const filterContainer = document.getElementById('filter-container');
const loadServerBtn = document.getElementById('load-server-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const completedCountSpan = document.getElementById('completed-count');
const totalCountSpan = document.getElementById('total-count');

// Загружаем задачи из LocalStorage и инициализируем состояние
const storedTasks = loadTasks();
initializeTasks(storedTasks);

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====

/**
 * Функция для обновления статистики задач (выполнено/всего)
 */
const updateStats = () => {
    const allTasks = getTasks();
    const completedTasks = allTasks.filter(task => task.completed);
    completedCountSpan.textContent = completedTasks.length;
    totalCountSpan.textContent = allTasks.length;
};

/**
 * Функция для обновления активного состояния кнопок фильтра
 */
const updateActiveFilterButton = () => {
    // Находим все кнопки фильтра
    document.querySelectorAll('.filter-btn').forEach(btn => {
        // Добавляем класс 'active', если фильтр кнопки совпадает с текущим
        btn.classList.toggle('active', btn.dataset.filter === currentFilter);
    });
};

/**
 * Функция для отрисовки задач в интерфейсе
 */
const renderTasks = () => {
    // Получаем отфильтрованные задачи
    const filteredTasks = getFilteredTasks(currentFilter);
    
    // Очищаем контейнер задач
    taskList.innerHTML = '';
    
    // Объект для сопоставления приоритета с цветом
    const priorityColors = {
        low: 'bg-green-500',
        medium: 'bg-yellow-500',
        high: 'bg-red-500'
    };
    
    // Перебираем все задачи для отрисовки
    filteredTasks.forEach(task => {
        // Создаем элемент списка
        const li = document.createElement('li');
        // Сохраняем ID задачи в data-атрибут для последующего поиска
        li.dataset.id = task.id;
        // Добавляем классы для стилизации
        li.className = 'p-3 bg-gray-50 rounded flex items-center gap-3 hover:bg-gray-100 transition';
        
        // Определяем цвет полоски приоритета
        const priorityColor = priorityColors[task.priority] || 'bg-zinc-600';
        
        // Формируем HTML-разметку задачи
        li.innerHTML = `
            <div class="w-1 h-8 ${priorityColor} rounded-full"></div>
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text flex-1 ${task.completed ? 'completed' : ''}">${task.text}</span>
            <button class="delete-btn text-red-500 hover:text-red-700">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        // Добавляем обработчик двойного клика для изменения приоритета
        li.addEventListener('dblclick', (e) => {
            // Игнорируем двойной клик по чекбоксу или кнопке удаления
            if (e.target.closest('.task-checkbox') || e.target.closest('.delete-btn')) {
                return;
            }
            // Запускаем режим редактирования приоритета
            startPriorityEdit(task, li, li.querySelector('.task-text'));
        });
        
        // Добавляем задачу в конец списка
        taskList.appendChild(li);
    });
    
    // Обновляем статистику
    updateStats();
};

/**
 * Функция для сохранения задач и перерисовки интерфейса
 */
const saveAndRender = () => {
    // Получаем все задачи
    const allTasks = getTasks();
    // Сохраняем их в LocalStorage
    saveTasks(allTasks);
    // Перерисовываем интерфейс
    renderTasks();
};

/**
 * Функция для редактирования приоритета задачи по двойному клику
 * @param {Object} task - Объект задачи
 * @param {HTMLElement} li - DOM-элемент задачи
 * @param {HTMLElement} taskTextElement - Элемент с текстом задачи
 */
const startPriorityEdit = (task, li, taskTextElement) => {
    // Создаем выпадающий список для выбора приоритета
    const select = document.createElement('select');
    select.className = 'p-1 border rounded ml-2';
    
    // Массив возможных приоритетов
    const priorities = ['low', 'medium', 'high'];
    
    // Заполняем выпадающий список опциями
    priorities.forEach(priority => {
        const option = document.createElement('option');
        option.value = priority;
        // Форматируем текст для отображения
        option.textContent = priority === 'low' ? 'Низкий' : 
                            priority === 'medium' ? 'Средний' : 'Высокий';
        // Если приоритет совпадает с текущим, делаем опцию выбранной
        if (task.priority === priority) {
            option.selected = true;
        }
        select.appendChild(option);
    });
    
    // Вставляем select после текста задачи
    taskTextElement.insertAdjacentElement('afterend', select);
    // Устанавливаем фокус на select
    select.focus();
    
    /**
     * Функция для сохранения выбранного приоритета
     */
    const savePriority = () => {
        const newPriority = select.value;
        // Если приоритет изменился
        if (newPriority !== task.priority) {
            // Обновляем приоритет задачи
            updateTaskPriority(task.id, newPriority);
            // Сохраняем изменения и перерисовываем
            saveAndRender();
        }
        // Удаляем select из DOM
        select.remove();
    };
    
    // Обработчик изменения выбора (мышкой или клавишами)
    select.addEventListener('change', savePriority);
    
    // Обработчик потери фокуса
    select.addEventListener('blur', savePriority);
    
    // Обработчик клавиатуры
    select.addEventListener('keydown', (e) => {
        // При нажатии Enter сохраняем
        if (e.key === 'Enter') {
            savePriority();
        }
        // При нажатии Escape отменяем без сохранения
        if (e.key === 'Escape') {
            select.remove();
        }
    });
};

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====

// Обработчик изменения статуса задачи (клик по чекбоксу)
taskList.addEventListener('change', (e) => {
    // Проверяем, что кликнули именно по чекбоксу
    if (!e.target.classList.contains('task-checkbox')) return;
    
    // Находим родительский элемент задачи
    const li = e.target.closest('li');
    if (!li) return;
    
    // Получаем ID задачи из data-атрибута
    const id = li.dataset.id;
    
    // Переключаем статус задачи локально
    toggleTask(id);
    
    // Получаем обновленную задачу
    const task = getTasks().find(t => t.id === id);
    
    // Если задача имеет серверный ID (числовой), обновляем её на сервере
    if (task && !isNaN(parseInt(id))) {
        updateTodo(parseInt(id), { completed: task.completed })
            .catch(error => console.error('Ошибка при обновлении на сервере:', error));
    }
    
    // Сохраняем изменения и перерисовываем
    saveAndRender();
});

// Обработчик клика по кнопке удаления
taskList.addEventListener('click', async (e) => {
    // Ищем ближайший элемент с классом delete-btn
    const deleteBtn = e.target.closest('.delete-btn');
    if (!deleteBtn) return;
    
    // Находим родительский элемент задачи
    const li = deleteBtn.closest('li');
    if (!li) return;
    
    // Получаем ID задачи
    const id = li.dataset.id;
    
    // Удаляем задачу локально
    deleteTask(id);
    
    // Если задача имеет серверный ID (числовой), удаляем её с сервера
    if (!isNaN(parseInt(id))) {
        try {
            await deleteTodo(parseInt(id));
        } catch (error) {
            console.error('Ошибка при удалении с сервера:', error);
        }
    }
    
    // Сохраняем изменения и перерисовываем
    saveAndRender();
});

// Обработчик отправки формы добавления задачи
taskForm.addEventListener('submit', async (e) => {
    // Отменяем стандартное поведение формы (перезагрузку страницы)
    e.preventDefault();
    
    // Получаем текст задачи и удаляем лишние пробелы
    const text = taskInput.value.trim();
    if (!text) return;
    
    // Получаем выбранный приоритет
    const priority = prioritySelect.value;
    
    // Добавляем задачу локально
    addTask(text, priority);
    
    // Получаем созданную задачу
    const newTask = getTasks().find(t => t.text === text && t.priority === priority);
    
    // Отправляем задачу на сервер
    if (newTask) {
        try {
            // Создаем задачу на сервере
            const serverTask = await createTodo({
                title: text,
                completed: false
            });
            
            // Заменяем локальный ID на серверный с префиксом
            deleteTask(newTask.id);
            addTask(text, priority);
            const updatedTask = getTasks().find(t => t.text === text && t.priority === priority);
            if (updatedTask) {
                updatedTask.id = serverTask.id.toString();
                updatedTask.completed = false;
            }
        } catch (error) {
            console.error('Ошибка при создании на сервере:', error);
        }
    }
    
    // Очищаем форму
    taskInput.value = '';
    prioritySelect.value = 'medium';
    
    // Сохраняем изменения и перерисовываем
    saveAndRender();
});

// Обработчик клика по кнопкам фильтра
filterContainer.addEventListener('click', (e) => {
    // Проверяем, что кликнули по элементу с data-filter
    const filterBtn = e.target.closest('[data-filter]');
    if (!filterBtn) return;
    
    // Получаем значение фильтра
    const filterValue = filterBtn.dataset.filter;
    
    // Обновляем текущий фильтр
    currentFilter = filterValue;
    
    // Сохраняем фильтр в SessionStorage
    saveFilter(currentFilter);
    
    // Обновляем активное состояние кнопок
    updateActiveFilterButton();
    
    // Перерисовываем задачи с новым фильтром
    renderTasks();
});

// Обработчик клика по кнопке "Загрузить с сервера"
loadServerBtn.addEventListener('click', async () => {
    // Блокируем кнопку во время загрузки
    loadServerBtn.disabled = true;
    loadServerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
    
    try {
        // Получаем задачи с сервера
        const serverTasks = await fetchTodos();
        
        // Получаем текущие задачи
        const currentTasks = getTasks();
        
        // Создаем множество текстов текущих задач (для проверки дубликатов)
        const existingTexts = new Set(
            currentTasks.map(task => task.text.trim().toLowerCase())
        );
        
        // Счетчик добавленных задач
        let addedCount = 0;
        
        // Перебираем задачи с сервера
        for (const serverTask of serverTasks) {
            // Проверяем на дубликат
            const taskText = serverTask.title.trim();
            if (!existingTexts.has(taskText.toLowerCase())) {
                // Добавляем задачу с приоритетом medium по умолчанию
                addTask(taskText, 'medium');
                
                // Получаем добавленную задачу
                const newTask = getTasks().find(t => t.text === taskText);
                if (newTask) {
                    // Устанавливаем статус выполнения с сервера
                    newTask.completed = serverTask.completed;
                    // Заменяем ID на серверный
                    newTask.id = serverTask.id.toString();
                }
                
                // Добавляем текст в множество для предотвращения дубликатов
                existingTexts.add(taskText.toLowerCase());
                addedCount++;
            }
        }
        
        // Сохраняем изменения и перерисовываем
        saveAndRender();
        
        // Показываем сообщение о результате
        if (addedCount > 0) {
            alert(`Загружено ${addedCount} новых задач`);
        } else {
            alert('Новых задач не найдено');
        }
    } catch (error) {
        console.error('Ошибка при загрузке с сервера:', error);
        alert('Ошибка при загрузке задач с сервера');
    } finally {
        // Разблокируем кнопку
        loadServerBtn.disabled = false;
        loadServerBtn.innerHTML = '<i class="fas fa-download"></i> Загрузить с сервера';
    }
});

// Обработчик клика по кнопке "Удалить выполненные"
clearCompletedBtn.addEventListener('click', () => {
    // Спрашиваем подтверждение у пользователя
    if (confirm('Вы уверены, что хотите удалить все выполненные задачи?')) {
        // Удаляем выполненные задачи
        deleteCompletedTasks();
        
        // Сохраняем изменения и перерисовываем
        saveAndRender();
    }
});

// ===== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ =====

// Обновляем активное состояние кнопок фильтра
updateActiveFilterButton();

// Первоначальная отрисовка задач
renderTasks();