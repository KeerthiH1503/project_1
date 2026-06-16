import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit3, Check, X, Calendar, Tag, ChevronDown, LayoutDashboard, List, BarChart2 } from 'lucide-react'

const COLUMNS = ['To Do', 'In Progress', 'Done']
const PRIORITIES = ['Low', 'Medium', 'High']
const PRIORITY_COLORS = { Low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', Medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30', High: 'bg-rose-500/20 text-rose-400 border-rose-500/30' }
const COL_COLORS = { 'To Do': 'border-indigo-500', 'In Progress': 'border-amber-500', 'Done': 'border-emerald-500' }
const COL_HEADER = { 'To Do': 'text-indigo-400', 'In Progress': 'text-amber-400', 'Done': 'text-emerald-400' }

const genId = () => Math.random().toString(36).slice(2)

const SAMPLE = [
  { id: genId(), title: 'Set up project structure', desc: 'Initialize repo, install deps, configure linting', priority: 'High', due: '2026-06-20', status: 'Done', tags: ['setup', 'dev'] },
  { id: genId(), title: 'Design database schema', desc: 'Define collections and relationships in MongoDB', priority: 'High', due: '2026-06-22', status: 'Done', tags: ['backend', 'db'] },
  { id: genId(), title: 'Build REST API endpoints', desc: 'CRUD operations for tasks, users, and projects', priority: 'High', due: '2026-06-25', status: 'In Progress', tags: ['api', 'backend'] },
  { id: genId(), title: 'Create React components', desc: 'TaskCard, KanbanColumn, Modal, Sidebar', priority: 'Medium', due: '2026-06-27', status: 'In Progress', tags: ['frontend', 'react'] },
  { id: genId(), title: 'Implement drag and drop', desc: 'Allow tasks to be dragged between columns', priority: 'Medium', due: '2026-06-28', status: 'To Do', tags: ['ux', 'frontend'] },
  { id: genId(), title: 'Add user authentication', desc: 'JWT login/register flow with protected routes', priority: 'High', due: '2026-06-30', status: 'To Do', tags: ['auth', 'security'] },
  { id: genId(), title: 'Write unit tests', desc: 'Test API endpoints and React components', priority: 'Low', due: '2026-07-05', status: 'To Do', tags: ['testing'] },
  { id: genId(), title: 'Deploy to Vercel + Railway', desc: 'CI/CD pipeline, env vars, domain setup', priority: 'Medium', due: '2026-07-10', status: 'To Do', tags: ['devops', 'deploy'] },
]

function TaskCard({ task, onEdit, onDelete, onMove }) {
  const isOverdue = task.status !== 'Done' && task.due && new Date(task.due) < new Date()
  return (
    <div className="bg-[#1a1a24] border border-white/5 rounded-xl p-4 hover:border-white/15 transition-all group shadow-lg">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-semibold text-slate-100 leading-snug flex-1">{task.title}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(task)} className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><Edit3 size={13}/></button>
          <button onClick={() => onDelete(task.id)} className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"><Trash2 size={13}/></button>
        </div>
      </div>
      {task.desc && <p className="text-xs text-slate-500 mb-3 leading-relaxed">{task.desc}</p>}
      <div className="flex flex-wrap gap-1 mb-3">
        {task.tags?.map(t => (
          <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{t}</span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
        {task.due && <span className={`text-[10px] flex items-center gap-1 ${isOverdue ? 'text-rose-400' : 'text-slate-500'}`}><Calendar size={10}/>{task.due}</span>}
      </div>
      <div className="mt-3 flex gap-1">
        {COLUMNS.filter(c => c !== task.status).map(col => (
          <button key={col} onClick={() => onMove(task.id, col)} className="text-[10px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">→ {col}</button>
        ))}
      </div>
    </div>
  )
}

function Modal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task || { title: '', desc: '', priority: 'Medium', due: '', status: 'To Do', tags: [] })
  const [tagInput, setTagInput] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const addTag = () => { if (tagInput.trim()) { set('tags', [...(form.tags||[]), tagInput.trim()]); setTagInput('') } }
  const removeTag = (i) => set('tags', form.tags.filter((_, idx) => idx !== i))
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#16161f] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">{task ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-slate-400"><X size={16}/></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Title</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="Task title"/>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Description</label>
            <textarea value={form.desc} onChange={e => set('desc', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors resize-none" rows={2} placeholder="Optional description"/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Priority</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors">
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors">
                {COLUMNS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Due Date</label>
            <input type="date" value={form.due} onChange={e => set('due', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"/>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Tags</label>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="Add tag + Enter"/>
              <button onClick={addTag} className="px-3 py-2.5 bg-indigo-600 rounded-xl text-white text-sm hover:bg-indigo-500 transition-colors"><Plus size={14}/></button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {form.tags?.map((t, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">{t}<button onClick={() => removeTag(i)}><X size={9}/></button></span>)}
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm hover:bg-white/5 transition-colors">Cancel</button>
          <button onClick={() => form.title && onSave(form)} className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors flex items-center justify-center gap-2"><Check size={14}/> Save</button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [tasks, setTasks] = useState(() => { try { return JSON.parse(localStorage.getItem('tf_tasks')) || SAMPLE } catch { return SAMPLE } })
  const [modal, setModal] = useState(null)
  const [editTask, setEditTask] = useState(null)
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('kanban')

  useEffect(() => { localStorage.setItem('tf_tasks', JSON.stringify(tasks)) }, [tasks])

  const saveTask = (form) => {
    if (editTask) {
      setTasks(ts => ts.map(t => t.id === editTask.id ? { ...form, id: t.id } : t))
    } else {
      setTasks(ts => [...ts, { ...form, id: genId() }])
    }
    setModal(null); setEditTask(null)
  }

  const deleteTask = (id) => setTasks(ts => ts.filter(t => t.id !== id))
  const moveTask = (id, status) => setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t))
  const openEdit = (task) => { setEditTask(task); setModal('edit') }

  const filtered = filter === 'All' ? tasks : tasks.filter(t => t.priority === filter)

  const stats = { total: tasks.length, done: tasks.filter(t => t.status === 'Done').length, inprog: tasks.filter(t => t.status === 'In Progress').length, todo: tasks.filter(t => t.status === 'To Do').length }

  return (
    <div className="min-h-screen bg-[#0f0f13]">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#12121a] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Check size={16} className="text-white"/>
            </div>
            <span className="text-white font-bold tracking-tight">TaskFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('kanban')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view==='kanban' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}><LayoutDashboard size={13} className="inline mr-1"/>Kanban</button>
            <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view==='list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}><List size={13} className="inline mr-1"/>List</button>
            <button onClick={() => setView('stats')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view==='stats' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}><BarChart2 size={13} className="inline mr-1"/>Stats</button>
            <button onClick={() => { setEditTask(null); setModal('edit') }} className="ml-2 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1"><Plus size={13}/>New Task</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats bar */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[['Total', stats.total, 'text-white', 'from-indigo-500/20 to-violet-500/20'], ['To Do', stats.todo, 'text-indigo-400', 'from-indigo-500/10 to-transparent'], ['In Progress', stats.inprog, 'text-amber-400', 'from-amber-500/10 to-transparent'], ['Done', stats.done, 'text-emerald-400', 'from-emerald-500/10 to-transparent']].map(([label, val, color, bg]) => (
            <div key={label} className={`bg-gradient-to-br ${bg} border border-white/5 rounded-2xl p-4`}>
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className={`text-2xl font-bold ${color}`}>{val}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-5">
          {['All', 'High', 'Medium', 'Low'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter===f ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}>{f}</button>
          ))}
        </div>

        {/* Kanban View */}
        {view === 'kanban' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COLUMNS.map(col => {
              const colTasks = filtered.filter(t => t.status === col)
              return (
                <div key={col} className={`bg-[#12121a] border-t-2 ${COL_COLORS[col]} rounded-2xl p-4`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className={`text-sm font-bold ${COL_HEADER[col]}`}>{col}</h2>
                    <span className="text-xs bg-white/5 text-slate-400 px-2 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>
                  <div className="space-y-3">
                    {colTasks.map(t => <TaskCard key={t.id} task={t} onEdit={openEdit} onDelete={deleteTask} onMove={moveTask}/>)}
                    {colTasks.length === 0 && <p className="text-center text-slate-600 text-xs py-8">No tasks here</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="space-y-2">
            {filtered.map(t => (
              <div key={t.id} className="bg-[#1a1a24] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-white/10 transition-colors group">
                <button onClick={() => moveTask(t.id, t.status === 'Done' ? 'To Do' : 'Done')} className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${t.status === 'Done' ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600 hover:border-emerald-500'}`}>{t.status === 'Done' && <Check size={10} className="text-white"/>}</button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${t.status === 'Done' ? 'line-through text-slate-500' : 'text-slate-100'}`}>{t.title}</p>
                  {t.desc && <p className="text-xs text-slate-500 truncate">{t.desc}</p>}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border hidden md:block ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                <span className="text-xs text-slate-500 hidden md:block w-24 text-right">{t.due || '—'}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"><Edit3 size={12}/></button>
                  <button onClick={() => deleteTask(t.id)} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"><Trash2 size={12}/></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats View */}
        {view === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-4">Completion Rate</h3>
              <div className="text-5xl font-black text-indigo-400 mb-2">{stats.total ? Math.round((stats.done/stats.total)*100) : 0}%</div>
              <div className="w-full bg-white/5 rounded-full h-2 mt-3">
                <div className="bg-gradient-to-r from-indigo-500 to-violet-500 h-2 rounded-full transition-all" style={{width: `${stats.total ? (stats.done/stats.total)*100 : 0}%`}}/>
              </div>
              <p className="text-xs text-slate-500 mt-2">{stats.done} of {stats.total} tasks completed</p>
            </div>
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-4">By Priority</h3>
              {PRIORITIES.map(p => {
                const count = tasks.filter(t => t.priority === p).length
                return (
                  <div key={p} className="mb-3">
                    <div className="flex justify-between text-xs mb-1"><span className="text-slate-400">{p}</span><span className="text-slate-300">{count}</span></div>
                    <div className="w-full bg-white/5 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${p==='High'?'bg-rose-500':p==='Medium'?'bg-amber-500':'bg-emerald-500'}`} style={{width: `${tasks.length ? (count/tasks.length)*100 : 0}%`}}/>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-4">By Status</h3>
              {COLUMNS.map(col => {
                const count = tasks.filter(t => t.status === col).length
                return (
                  <div key={col} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <span className={`text-sm ${COL_HEADER[col]}`}>{col}</span>
                    <span className="text-white font-bold text-lg">{count}</span>
                  </div>
                )
              })}
            </div>
            <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-4">Overdue Tasks</h3>
              {tasks.filter(t => t.status !== 'Done' && t.due && new Date(t.due) < new Date()).map(t => (
                <div key={t.id} className="flex items-center gap-2 py-2 border-b border-white/5 last:border-0">
                  <span className="text-rose-400 text-xs">●</span>
                  <span className="text-sm text-slate-300 flex-1 truncate">{t.title}</span>
                  <span className="text-xs text-rose-400">{t.due}</span>
                </div>
              ))}
              {tasks.filter(t => t.status !== 'Done' && t.due && new Date(t.due) < new Date()).length === 0 && <p className="text-slate-600 text-xs text-center py-4">No overdue tasks 🎉</p>}
            </div>
          </div>
        )}
      </div>
      {modal && <Modal task={editTask} onClose={() => { setModal(null); setEditTask(null) }} onSave={saveTask}/>}
    </div>
  )
}
