import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Link } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import useTranslation from '../../i18n/useTranslation';

const PriorityDot = ({ priority }) => {
  const colors = {
    low: 'bg-slate-300',
    normal: 'bg-blue-400',
    high: 'bg-orange-400',
    urgent: 'bg-red-500'
  };
  return <div className={`w-2 h-2 rounded-full ${colors[priority] || colors.normal}`} title={priority} />;
};

export default function TaskCard({ task, index, onDelete, onAccept, onReject, onStart, onFinish }) {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const isManager = ['company_admin', 'manager', 'dept_head'].includes(user?.role);
  const isCreator = task.created_by === user?.sub;
  const canDelete = isManager || isCreator;
  const canAccept = isManager && task.status === 'completed' && !task.accepted_at;
  const canStart = task.status === 'pending';
  const canFinish = task.status === 'in_progress';
  const canEdit = isManager || isCreator;

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
  const isDueSoon = task.due_date && new Date(task.due_date) < new Date(Date.now() + 86400000) && task.status !== 'completed';

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white p-3 rounded-lg shadow-sm border border-slate-100 mb-2 hover:shadow-md transition-shadow group ${
            snapshot.isDragging ? 'shadow-lg rotate-2' : ''
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-sm font-medium text-slate-800 line-clamp-2 flex-1 mr-2">{task.title}</h4>
            <PriorityDot priority={task.priority} />
          </div>
          
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <div className="flex items-center gap-1">
              {task.creator && (
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600" title={`Created by ${task.creator}`}>
                  {task.creator.charAt(0)}
                </div>
              )}
            </div>
            
            {task.due_date && (
              <span className={`${isOverdue ? 'text-red-500 font-medium' : isDueSoon ? 'text-orange-500' : ''}`}>
                {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>

          {task.accepted_at && (
            <div className="mb-2 bg-green-50 text-green-700 text-[10px] px-2 py-1 rounded border border-green-100 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              {t('taskCard.accepted')}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity pt-2 border-t border-slate-50">
            {canStart && (
              <button
                onClick={(e) => { e.stopPropagation(); onStart(task.id); }}
                className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 border border-blue-200"
                title={t('taskCard.start')}
              >
                {t('taskCard.start')}
              </button>
            )}
            {canFinish && (
              <button
                onClick={(e) => { e.stopPropagation(); onFinish(task.id); }}
                className="text-[10px] bg-green-50 text-green-600 px-2 py-1 rounded hover:bg-green-100 border border-green-200"
                title={t('taskCard.finish')}
              >
                {t('taskCard.finish')}
              </button>
            )}
             {canAccept && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onAccept(task.id); }}
                  className="text-[10px] bg-green-50 text-green-600 px-2 py-1 rounded hover:bg-green-100 border border-green-200"
                  title={t('taskCard.accept')}
                >
                  {t('taskCard.accept')}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onReject(task.id); }}
                  className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100 border border-red-200"
                  title={t('taskCard.reject')}
                >
                  {t('taskCard.reject')}
                </button>
              </>
            )}
            {canEdit && (
              <Link
                to={`/tasks/${task.id}/edit`}
                className="text-slate-400 hover:text-blue-500"
                title={t('common.edit')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              </Link>
            )}
            {canDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                className="text-slate-400 hover:text-red-500"
                title={t('common.delete')}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
