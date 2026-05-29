document.addEventListener('DOMContentLoaded', () => {
    // 1. Elementos da Interface (DOM)
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    
    const todoList = document.getElementById('todo-list');
    const doingList = document.getElementById('doing-list');
    const doneList = document.getElementById('done-list');

    const todoCounter = document.getElementById('todo-counter');
    const doingCounter = document.getElementById('doing-counter');
    const doneCounter = document.getElementById('done-counter');

    // 2. Banco de Dados Local (Estado da Aplicação)
    // Busca os dados já salvos ou inicia um array vazio se for a primeira vez
    let tasks = JSON.parse(localStorage.getItem('kanban_tasks')) || [];

    // 3. Inicialização do Sistema
    renderTasks();

    // 4. Ouvintes de Eventos (Event Listeners)
    addBtn.addEventListener('click', createNewTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') createNewTask();
    });

    // 5. Função: Criar Nova Tarefa
    function createNewTask() {
        const text = taskInput.value.trim();
        
        if (text === '') {
            alert('Por favor, digite uma descrição para a tarefa!');
            return;
        }

        // Modelo de dados de cada tarefa
        const newTask = {
            id: Date.now().toString(), // Gera um ID único baseado no milissegundo atual
            text: text,
            status: 'todo' // Status iniciais: 'todo', 'doing' ou 'done'
        };

        tasks.push(newTask);
        saveToLocalStorage();
        renderTasks();
        
        taskInput.value = ''; // Limpa o campo de texto
        taskInput.focus();
    }

    // 6. Função: Desenhar (Renderizar) os Cards na Tela
    function renderTasks() {
        // Limpa as colunas antes de desenhar para não duplicar itens
        todoList.innerHTML = '';
        doingList.innerHTML = '';
        doneList.innerHTML = '';

        // Contadores locais para atualizar no topo de cada coluna
        let countTodo = 0;
        let countDoing = 0;
        let countDone = 0;

        tasks.forEach(task => {
            // Cria a estrutura HTML do Card do zero
            const card = document.createElement('div');
            card.classList.add('task-card');
            
            // Injeta o texto da tarefa de forma segura para evitar XSS
            const textSpan = document.createElement('span');
            textSpan.classList.add('task-text');
            textSpan.textContent = task.text;
            card.appendChild(textSpan);

            // Cria o container dos botões de ação
            const actionsDiv = document.createElement('div');
            actionsDiv.classList.add('task-actions');

            // Lógica de controle de fluxo de botões com base no status atual
            if (task.status === 'todo') {
                countTodo++;
                
                // Botão Avançar para "Em Andamento"
                const nextBtn = document.createElement('button');
                nextBtn.classList.add('action-btn');
                nextBtn.innerHTML = '➡️';
                nextBtn.title = 'Avançar tarefa';
                nextBtn.addEventListener('click', () => changeStatus(task.id, 'doing'));
                actionsDiv.appendChild(nextBtn);

                todoList.appendChild(card);
            } 
            else if (task.status === 'doing') {
                countDoing++;

                // Botão Voltar para "A Fazer"
                const prevBtn = document.createElement('button');
                prevBtn.classList.add('action-btn');
                prevBtn.innerHTML = '⬅️';
                prevBtn.title = 'Voltar tarefa';
                prevBtn.addEventListener('click', () => changeStatus(task.id, 'todo'));
                actionsDiv.appendChild(prevBtn);

                // Botão Avançar para "Concluído"
                const nextBtn = document.createElement('button');
                nextBtn.classList.add('action-btn');
                nextBtn.innerHTML = '➡️';
                nextBtn.title = 'Concluir tarefa';
                nextBtn.addEventListener('click', () => changeStatus(task.id, 'done'));
                actionsDiv.appendChild(nextBtn);

                doingList.appendChild(card);
            } 
            else if (task.status === 'done') {
                countDone++;

                // Botão Deletar Definitivamente
                const deleteBtn = document.createElement('button');
                deleteBtn.classList.add('action-btn');
                deleteBtn.innerHTML = '❌';
                deleteBtn.title = 'Excluir tarefa';
                deleteBtn.addEventListener('click', () => deleteTask(task.id));
                actionsDiv.appendChild(deleteBtn);

                doneList.appendChild(card);
            }

            card.appendChild(actionsDiv);
        });

        // Atualiza a numeração do cabeçalho das colunas dinamicamente
        todoCounter.textContent = countTodo;
        doingCounter.textContent = countDoing;
        doneCounter.textContent = countDone;
    }

    // 7. Função: Mudar Status da Tarefa (Fluxo do Kanban)
    function changeStatus(id, newStatus) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                task.status = newStatus;
            }
            return task;
        });
        saveToLocalStorage();
        renderTasks();
    }

    // 8. Função: Excluir uma Tarefa
    function deleteTask(id) {
        // Filtra mantendo apenas as tarefas que NÃO possuem o ID selecionado
        tasks = tasks.filter(task => task.id !== id);
        saveToLocalStorage();
        renderTasks();
    }

    // 9. Função: Sincronização Local (Essencial para PWA Offline)
    function saveToLocalStorage() {
        localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
    }

    // 10. Registro automático do Service Worker do PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('PWA: Service Worker do Kanban ativo!'))
                .catch(err => console.log('PWA: Falha ao carregar o Service Worker:', err));
        });
    }
});
