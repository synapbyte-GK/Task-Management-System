  let tasks = JSON.parse(localStorage.getItem('gk-tasks') || 'null') || [
    {id:1,title:'Build IoT Sensor Dashboard',desc:'Create real-time dashboard for temperature monitoring',priority:'high',tag:'Development',due:'2026-10-15',status:'todo'},
    {id:2,title:'Learn React Framework',desc:'Complete React tutorials and build a sample project',priority:'medium',tag:'Research',due:'2026-10-20',status:'progress'},
    {id:3,title:'Portfolio Design Update',desc:'Add new projects and update skills section',priority:'high',tag:'Design',due:'2026-10-10',status:'done'},
    {id:4,title:'DSA Practice — Trees',desc:'Solve 10 tree problems on LeetCode',priority:'medium',tag:'Development',due:'2026-10-18',status:'todo'},
    {id:5,title:'Submit Assignment',desc:'Operating Systems assignment submission',priority:'high',tag:'Research',due:'2026-10-12',status:'progress'},
    {id:6,title:'Git Workflow',desc:'Set up proper branching strategy for projects',priority:'low',tag:'DevOps',due:'2026-10-25',status:'done'}
  ];
  let nextId = Math.max(...tasks.map(t=>t.id)) + 1;
  let dragId = null;
  let editId = null;
  let currentFilter = 'all';

  function save() { localStorage.setItem('gk-tasks', JSON.stringify(tasks)); }

  function render() {
    const cols = ['todo','progress','done'];
    cols.forEach(s => {
      let filtered = tasks.filter(t => t.status === s);
      if (currentFilter !== 'all') filtered = filtered.filter(t => t.priority === currentFilter);
      document.getElementById('tasks-' + s).innerHTML = filtered.map(taskHTML).join('');
      document.getElementById('cnt-' + s).textContent = filtered.length;
    });
    document.getElementById('s-total').textContent = tasks.length;
    document.getElementById('s-todo').textContent = tasks.filter(t=>t.status==='todo').length;
    document.getElementById('s-prog').textContent = tasks.filter(t=>t.status==='progress').length;
    document.getElementById('s-done').textContent = tasks.filter(t=>t.status==='done').length;

    document.querySelectorAll('.task-card').forEach(c => {
      c.setAttribute('draggable','true');
      c.addEventListener('dragstart', e => { dragId = +c.dataset.id; c.classList.add('dragging'); });
      c.addEventListener('dragend', () => c.classList.remove('dragging'));
    });
  }

  function taskHTML(t) {
    const pCls = {high:'p-high',medium:'p-medium',low:'p-low'}[t.priority];
    const pLabel = {high:'🔴 High',medium:'🟡 Medium',low:'🟢 Low'}[t.priority];
    const overdueStyle = t.due && new Date(t.due) < new Date() && t.status !== 'done' ? 'color:#f87171' : '';
    return `<div class="task-card" data-id="${t.id}">
      <div class="task-header">
        <div class="task-title">${t.title}</div>
        <div class="task-actions">
          <button class="task-btn" onclick="editTask(${t.id})" title="Edit"><i class="fas fa-pen"></i></button>
          <button class="task-btn delete" onclick="deleteTask(${t.id})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      ${t.desc ? `<div class="task-desc">${t.desc}</div>` : ''}
      <div class="task-meta">
        <span class="priority ${pCls}">${pLabel}</span>
        <span class="tag">${t.tag}</span>
        ${t.due ? `<span class="due" style="${overdueStyle}"><i class="fas fa-calendar"></i> ${t.due}</span>` : ''}
      </div>
    </div>`;
  }

  function onDragOver(e, col) {
    e.preventDefault();
    document.getElementById('col-'+col).classList.add('drag-over');
  }
  function onDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
  }
  function onDrop(e, status) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    if (dragId) {
      const t = tasks.find(t => t.id === dragId);
      if (t) { t.status = status; save(); render(); }
      dragId = null;
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save(); render();
  }

  function editTask(id) {
    const t = tasks.find(t => t.id === id);
    editId = id;
    document.getElementById('f-title').value = t.title;
    document.getElementById('f-desc').value = t.desc;
    document.getElementById('f-priority').value = t.priority;
    document.getElementById('f-tag').value = t.tag;
    document.getElementById('f-due').value = t.due;
    document.getElementById('modal-title').textContent = '✏️ Edit Task';
    openModal();
  }

  function openModal() { document.getElementById('modal').classList.add('open'); }
  function closeModal() {
    document.getElementById('modal').classList.remove('open');
    editId = null;
    document.getElementById('f-title').value = '';
    document.getElementById('f-desc').value = '';
    document.getElementById('f-due').value = '';
    document.getElementById('modal-title').textContent = '➕ Add New Task';
  }

  function saveTask() {
    const title = document.getElementById('f-title').value.trim();
    if (!title) { document.getElementById('f-title').style.borderColor = '#f87171'; return; }
    document.getElementById('f-title').style.borderColor = '';
    const data = {
      id: editId || nextId++,
      title,
      desc: document.getElementById('f-desc').value.trim(),
      priority: document.getElementById('f-priority').value,
      tag: document.getElementById('f-tag').value,
      due: document.getElementById('f-due').value,
      status: editId ? tasks.find(t=>t.id===editId).status : 'todo'
    };
    if (editId) tasks = tasks.map(t => t.id === editId ? data : t);
    else tasks.push(data);
    save(); render(); closeModal();
  }

  function filterTasks(f, btn) {
    currentFilter = f;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter(t => t.status !== 'done');
    save(); render();
  }

  document.getElementById('modal').addEventListener('click', e => {
    if (e.target.id === 'modal') closeModal();
  });

  render();
