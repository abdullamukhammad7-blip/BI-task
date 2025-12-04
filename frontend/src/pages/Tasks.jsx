import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import api from '../api/api.js';
import useTranslation from '../i18n/useTranslation.js';
import useAuthStore from '../stores/authStore.js';
import TaskCard from '../components/Kanban/TaskCard.jsx';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  const isManager = ['company_admin', 'manager', 'dept_head'].includes(user?.role);

  const loadData = async () => {
    try {
      const tasksRes = await api.get('/tasks');
      setTasks(tasksRes.data.tasks || []);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId;
    
    // Optimistic update
    const updatedTasks = tasks.map(task => 
      task.id === draggableId ? { ...task, status: newStatus } : task
    );
    setTasks(updatedTasks);

    try {
      await api.patch(`/tasks/${draggableId}/status`, { status: newStatus });
    } catch (error) {
      console.error('Failed to update status', error);
      loadData(); // Revert on error
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Failed to delete task', error);
      alert('Failed to delete task');
    }
  };

  const handleAcceptTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'accepted' });
      loadData();
    } catch (error) {
      console.error('Failed to accept task', error);
      alert('Failed to accept task');
    }
  };

  const handleRejectTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'in_progress' });
      loadData();
    } catch (error) {
      console.error('Failed to reject task', error);
      alert('Failed to reject task');
    }
  };

  const handleStartTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'in_progress' });
      loadData();
    } catch (error) {
      console.error('Failed to start task', error);
      alert('Failed to start task');
    }
  };

  const handleFinishTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'completed' });
      loadData();
    } catch (error) {
      console.error('Failed to finish task', error);
      alert('Failed to finish task');
    }
  };

  const columns = {
    pending: { title: t('tasks.todo'), color: 'bg-slate-50' },
    in_progress: { title: t('tasks.doing'), color: 'bg-blue-50' },
    completed: { title: t('tasks.done'), color: 'bg-green-50' }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{t('tasks.board')}</h1>
        <div className="flex gap-3">
          <Link
            to="/tasks/create"
            className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-secondary"
          >
            + {t('tasks.create')}
          </Link>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 grid grid-cols-3 gap-6 overflow-hidden min-h-0">
          {Object.entries(columns).map(([columnId, column]) => (
            <div key={columnId} className={`flex flex-col rounded-xl ${column.color} p-4`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-700">{column.title}</h3>
                <span className="bg-white/50 px-2 py-0.5 rounded text-xs font-medium text-slate-500">
                  {tasks.filter(t => t.status === columnId).length}
                </span>
              </div>
              
              <Droppable droppableId={columnId}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 overflow-y-auto min-h-[100px] transition-colors ${
                      snapshot.isDraggingOver ? 'bg-black/5' : ''
                    }`}
                  >
                    {tasks
                      .filter(task => task.status === columnId && !task.accepted_at)
                      .map((task, index) => (
                        <TaskCard 
                          key={task.id} 
                          task={task} 
                          index={index} 
                          onDelete={handleDeleteTask}
                          onAccept={handleAcceptTask}
                          onReject={handleRejectTask}
                          onStart={handleStartTask}
                          onFinish={handleFinishTask}
                        />
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
