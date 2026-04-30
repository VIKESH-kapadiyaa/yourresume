import React from 'react';

const SidebarItem = ({ active, icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group ${
      active 
      ? 'bg-zinc-900 text-white shadow-lg shadow-zinc-300' 
      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-white' : 'group-hover:scale-110 transition-transform'}`} />
    <span className="text-sm font-semibold tracking-wide">{label}</span>
  </button>
);

export default SidebarItem;
