import React, { useEffect, useState } from 'react';

const taskColors = [
  '#6d63e8',
  '#e28c52',
  '#42a88a',
  '#db6680',
  '#4c91ce',
  '#b276c8',
  '#bd9a3e',
  '#508f95',
  '#d16f4d',
  '#7582d8',
  '#6c9d53',
  '#c56d9c',
];

const taskTagSets = [
  ['Development', 'Core', 'S'],
  ['Feature', 'UI', 'XS'],
  ['Task', 'To be discussed', 'M'],
  ['Release', 'Marketing', 'L'],
  ['Samples', 'Demo'],
  ['UI', 'Feature', 'XS'],
  ['Development', 'Core', 'XL'],
  ['Doc', 'Task', 'M'],
];

const statuses = [
  { id: 'todo', label: 'Todo' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'testing', label: 'Testing' },
  { id: 'done', label: 'Done' },
];

function getToday() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function formatTaskDate(date) {
  if (!date) return null;
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function addTaskItem(items, item) {
  const label = item.trim();
  const existingItems = items ?? [];
  if (!label || existingItems.some((existing) => existing.toLowerCase() === label.toLowerCase())) {
    return existingItems;
  }
  return [...existingItems, label];
}

const initialColumns = [
  {
    id: 'todo',
    title: 'Todo',
    tasks: [
      { id: 'task-1', title: 'Define project goals', progress: 0, color: taskColors[0], tags: taskTagSets[0] },
      { id: 'task-2', title: 'Create wireframes', progress: 15, color: taskColors[1], tags: taskTagSets[1] },
      { id: 'task-3', title: 'Plan the launch', progress: 0, color: taskColors[2], tags: taskTagSets[2] },
    ],
  },
  {
    id: 'in-progress',
    title: 'In progress',
    tasks: [
      { id: 'task-4', title: 'Build the dashboard', progress: 65, color: taskColors[3], tags: taskTagSets[3] },
      { id: 'task-5', title: 'Review user feedback', progress: 40, color: taskColors[4], tags: taskTagSets[4] },
    ],
  },
  {
    id: 'testing',
    title: 'Testing',
    tasks: [{
      id: 'task-6',
      title: 'Check mobile layouts',
      progress: 85,
      color: taskColors[5],
      tags: taskTagSets[5],
    }],
  },
  {
    id: 'done',
    title: 'Done',
    tasks: [
      { id: 'task-7', title: 'Set up the workspace', progress: 100, color: taskColors[6], tags: taskTagSets[6] },
      { id: 'task-8', title: 'Choose a color palette', progress: 100, color: taskColors[7], tags: taskTagSets[7] },
    ],
  },
];

function Icon({ name }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
        <path d="M10 11v5m4-5v5" />
      </>
    ),
    grip: (
      <>
        <circle cx="9" cy="5" r="1" />
        <circle cx="15" cy="5" r="1" />
        <circle cx="9" cy="12" r="1" />
        <circle cx="15" cy="12" r="1" />
        <circle cx="9" cy="19" r="1" />
        <circle cx="15" cy="19" r="1" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
  };

  return (
    <svg
      aria-hidden="true"
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function TaskCard({ task, columnId, selected, onSelect, onEdit, onRemove, onDrop }) {
  return (
    <article
      className={`task-card${selected ? ' task-card-selected' : ''}`}
      style={{ '--task-accent': task.color }}
      draggable
      onClick={onSelect}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', task.id);
        onSelect();
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDrop(event, columnId, task.id);
      }}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      aria-current={selected ? 'true' : undefined}
      aria-label={`${task.title}, ${task.progress}% complete${selected ? ', selected' : ''}`}
    >
      <div className="task-card-heading">
        <button className="task-title" type="button" onClick={onSelect}>
          {task.title}
        </button>
        <span className="drag-handle" aria-label="Drag to move task">
          <Icon name="grip" />
        </span>
      </div>

      <div className="progress-heading">
        <span className="progress-value">{task.progress}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={`${task.title} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={task.progress}
      >
        <span style={{ width: `${task.progress}%` }} />
      </div>

      {task.date && (
        <time className="task-date" dateTime={task.date}>
          {formatTaskDate(task.date)}
        </time>
      )}

      <div className="task-tags" aria-label="Task tags">
        {task.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>

      <div className="task-actions">
        <button
          className="icon-button"
          type="button"
          disabled={!selected}
          aria-label={`Edit ${task.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onEdit(task);
          }}
        >
          <Icon name="edit" />
        </button>
        <button
          className="icon-button icon-button-danger"
          type="button"
          disabled={!selected}
          aria-label={`Remove ${task.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onRemove(task.id);
          }}
        >
          <Icon name="trash" />
        </button>
      </div>
    </article>
  );
}

function TaskItemsDialog({ items, onClose, onSave }) {
  const [draftItems, setDraftItems] = useState(items);
  const [itemName, setItemName] = useState('');

  function addItem() {
    const updatedItems = addTaskItem(draftItems, itemName);
    if (updatedItems !== draftItems) {
      setDraftItems(updatedItems);
      setItemName('');
    }
  }

  return (
    <div
      className="dialog-backdrop items-dialog-backdrop"
      onMouseDown={onClose}
    >
      <section
        className="task-dialog items-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="items-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">TASK LABELS</p>
            <h2 id="items-dialog-title">Manage items</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close item manager" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="managed-items" aria-label="Current task items">
          {draftItems.length > 0 ? draftItems.map((item) => (
            <span className="managed-item" key={item}>
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => setDraftItems((current) => current.filter((entry) => entry !== item))}
              >
                <Icon name="close" />
              </button>
            </span>
          )) : (
            <p className="no-items">No items added yet.</p>
          )}
        </div>
        <div className="add-managed-item">
          <input
            autoFocus
            maxLength={30}
            value={itemName}
            onChange={(event) => setItemName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addItem();
              }
            }}
            placeholder="Enter item text"
            aria-label="New item text"
          />
          <button className="button button-primary" type="button" onClick={addItem} disabled={!itemName.trim()}>
            <Icon name="plus" />
            Add
          </button>
        </div>
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" type="button" onClick={() => onSave(draftItems)}>
            OK
          </button>
        </div>
      </section>
    </div>
  );
}

function TaskDialog({ task, defaultStatus, defaultColor, defaultTags, onClose, onSave }) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [progress, setProgress] = useState(task?.progress ?? 0);
  const [status, setStatus] = useState(task?.status ?? defaultStatus);
  const [date, setDate] = useState(task?.date ?? (task ? '' : getToday()));
  const [color, setColor] = useState(task?.color ?? defaultColor);
  const [items, setItems] = useState(task?.tags ?? defaultTags);
  const [itemsDialogOpen, setItemsDialogOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (itemsDialogOpen) setItemsDialogOpen(false);
        else onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [itemsDialogOpen, onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    onSave({
      id: task?.id,
      title: title.trim(),
      progress: Number(progress),
      status,
      date,
      color,
      tags: items,
    });
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{task ? 'UPDATE TASK' : 'NEW TASK'}</p>
            <h2 id="dialog-title">{task ? 'Edit task' : 'Create a task'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Name</span>
            <input
              autoFocus
              required
              maxLength={100}
              pattern=".*\S.*"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter a task name"
            />
          </label>
          <div className="form-grid">
            <label className="form-field">
              <span>Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {statuses.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Date</span>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
          </div>
          <label className="form-field progress-field">
            <span>Progress <strong>{progress}%</strong></span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progress}
              onChange={(event) => setProgress(event.target.value)}
              style={{ accentColor: color }}
            />
          </label>
          <label className="form-field color-field">
            <span>Color</span>
            <span className="color-control">
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                aria-label="Task color"
              />
              <span>{color.toUpperCase()}</span>
            </span>
          </label>
          <div className="form-field item-field">
            <div className="item-field-heading">
              <span>Add items</span>
              <button
                className="column-add"
                type="button"
                aria-label="Add or remove task items"
                onClick={() => setItemsDialogOpen(true)}
              >
                <Icon name="plus" />
              </button>
            </div>
            <div className="add-item-control">
              <div className="task-tags dialog-task-tags" aria-label="Task items">
                {items.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </div>
          </div>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              {task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
        {itemsDialogOpen && (
          <TaskItemsDialog
            items={items}
            onClose={() => setItemsDialogOpen(false)}
            onSave={(updatedItems) => {
              setItems(updatedItems);
              setItemsDialogOpen(false);
            }}
          />
        )}
      </section>
    </div>
  );
}

export default function App() {
  const [columns, setColumns] = useState(initialColumns);
  const [nextTaskColor, setNextTaskColor] = useState(8);
  const [selectedId, setSelectedId] = useState(null);
  const [dialogTask, setDialogTask] = useState(undefined);
  const [dialogColumnId, setDialogColumnId] = useState('todo');
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const selectedTask = columns.flatMap((column) => column.tasks).find((task) => task.id === selectedId);

  function openCreateDialog(columnId = 'todo') {
    setDialogColumnId(columnId);
    setDialogTask(null);
  }

  function openEditDialog(task = selectedTask) {
    if (task) {
      setSelectedId(task.id);
      const column = columns.find((current) => current.tasks.some((item) => item.id === task.id));
      setDialogTask({ ...task, status: column?.id ?? 'todo' });
    }
  }

  function removeTask(taskId) {
    setColumns((current) =>
      current.map((column) => ({
        ...column,
        tasks: column.tasks.filter((task) => task.id !== taskId),
      })),
    );
    setSelectedId((current) => (current === taskId ? null : current));
  }

  function saveTask(task) {
    if (task.id) {
      const taskData = task;
      const updatedTask = {
        ...taskData,
        tags: taskData.tags ?? [],
      };
      setColumns((current) => {
        const source = current.find((column) => column.tasks.some((item) => item.id === task.id));
        if (!source) return current;
        return current.map((column) => {
          if (column.id === updatedTask.status) {
            const existing = column.tasks.find((item) => item.id === task.id);
            return {
              ...column,
              tasks: existing
                ? column.tasks.map((item) => (item.id === task.id ? updatedTask : item))
                : [...column.tasks, updatedTask],
            };
          }
          if (column.id === source.id) {
            return { ...column, tasks: column.tasks.filter((item) => item.id !== task.id) };
          }
          return column;
        });
      });
    } else {
      const taskData = task;
      const newTask = {
        ...taskData,
        id: crypto.randomUUID(),
        color: task.color || taskColors[nextTaskColor % taskColors.length],
        tags: taskData.tags ?? taskTagSets[nextTaskColor % taskTagSets.length],
      };
      setNextTaskColor((current) => current + 1);
      setColumns((current) =>
        current.map((column) =>
          column.id === task.status ? { ...column, tasks: [...column.tasks, newTask] } : column,
        ),
      );
      setSelectedId(newTask.id);
    }
    setDialogTask(undefined);
  }

  function dropTask(event, targetColumnId, beforeTaskId = null) {
    const taskId = event.dataTransfer.getData('text/plain');
    if (!taskId) return;

    setColumns((current) => {
      const sourceColumn = current.find((column) => column.tasks.some((task) => task.id === taskId));
      const targetColumn = current.find((column) => column.id === targetColumnId);
      if (!sourceColumn || !targetColumn) return current;
      if (taskId === beforeTaskId) return current;

      const movingTask = sourceColumn.tasks.find((task) => task.id === taskId);
      const withoutTask = current.map((column) => ({
        ...column,
        tasks: column.tasks.filter((task) => task.id !== taskId),
      }));
      const nextTarget = withoutTask.find((column) => column.id === targetColumnId);
      const insertionIndex = beforeTaskId
        ? nextTarget.tasks.findIndex((task) => task.id === beforeTaskId)
        : -1;
      const tasks = [...nextTarget.tasks];
      tasks.splice(insertionIndex < 0 ? tasks.length : insertionIndex, 0, movingTask);

      return withoutTask.map((column) =>
        column.id === targetColumnId ? { ...column, tasks } : column,
      );
    });
    setDragOverColumn(null);
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">WORKSPACE / PROJECTS</p>
            <h1>Kanban styling</h1>
          </div>
        </div>
        <div className="toolbar" aria-label="Task actions">
          <span className="selection-status" aria-live="polite">
            {selectedTask ? `${selectedTask.title} selected` : 'Select a task to edit or remove'}
          </span>
          <button className="button button-primary" type="button" onClick={() => openCreateDialog()}>
            <Icon name="plus" />
            <span>Create</span>
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!selectedTask}
            onClick={() => openEditDialog()}
          >
            <Icon name="edit" />
            <span>Edit</span>
          </button>
          <button
            className="button button-danger"
            type="button"
            disabled={!selectedTask}
            onClick={() => selectedTask && removeTask(selectedTask.id)}
          >
            <Icon name="trash" />
            <span>Remove</span>
          </button>
        </div>
      </header>

      <section className="board" aria-label="Kanban board">
        {columns.map((column, index) => (
          <section
            key={column.id}
            className={`column${dragOverColumn === column.id ? ' column-drop-target' : ''}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOverColumn(column.id);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDragOverColumn(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              dropTask(event, column.id);
            }}
            aria-labelledby={`column-${column.id}`}
          >
            <div className="column-heading">
              <div className="column-title-wrap">
                <span className={`column-indicator indicator-${index}`} />
                <h2 id={`column-${column.id}`}>{column.title}</h2>
                <span className="task-count">{column.tasks.length}</span>
              </div>
              <button
                className="column-add"
                type="button"
                aria-label={`Create task in ${column.title}`}
                onClick={() => openCreateDialog(column.id)}
              >
                <Icon name="plus" />
              </button>
            </div>
            <div className="task-list">
              {column.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  columnId={column.id}
                  selected={task.id === selectedId}
                  onSelect={() => setSelectedId(task.id)}
                  onEdit={openEditDialog}
                  onRemove={removeTask}
                  onDrop={dropTask}
                />
              ))}
              {column.tasks.length === 0 && (
                <p className="empty-column">Drop a task here</p>
              )}
            </div>
            {column.tasks.length > 0 && (
              <button
                className="add-task-link"
                type="button"
                onClick={() => openCreateDialog(column.id)}
              >
                <Icon name="plus" />
                Add a task
              </button>
            )}
          </section>
        ))}
      </section>

      {dialogTask !== undefined && (
        <TaskDialog
          task={dialogTask}
          defaultStatus={dialogColumnId}
          defaultColor={taskColors[nextTaskColor % taskColors.length]}
          defaultTags={taskTagSets[nextTaskColor % taskTagSets.length]}
          onClose={() => setDialogTask(undefined)}
          onSave={saveTask}
        />
      )}
    </main>
  );
}
