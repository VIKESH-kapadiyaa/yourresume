import React from 'react';

const SidebarItem = ({ active, icon: Icon, label, onClick, compact = false }) => (
  <button
    onClick={onClick}
    className={
      compact 
      ? `flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all ${
          active ? 'text-zinc-900 bg-zinc-100' : 'text-zinc-400 hover:text-zinc-600'
        }`
      : `w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group ${
          active 
          ? 'bg-zinc-900 text-white shadow-lg shadow-zinc-300' 
          : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
        }`
    }
  >
    <Icon className={
      compact 
      ? `w-5 h-5 ${active ? 'text-zinc-900' : ''}`
      : `w-5 h-5 ${active ? 'text-white' : 'group-hover:scale-110 transition-transform'}`
    } />
    <span className={
      compact 
      ? `text-[10px] font-bold ${active ? 'text-zinc-900' : 'text-zinc-400'}`
      : "text-sm font-semibold tracking-wide"
    }>
      {compact ? label.split(' ')[0] : label}
    </span>
  </button>
);

export default SidebarItem;
