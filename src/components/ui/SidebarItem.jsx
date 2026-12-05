const SidebarItem = ({ active, icon: Icon, label, onClick, compact = false }) => (
  <button
    onClick={onClick}
    className={
      compact 
      ? `flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-2xl transition-all ${
          active ? 'text-[#1A1C1E] bg-[#EEF3F4]' : 'text-[#5A6068] hover:text-[#1A1C1E]'
        }`
      : `w-full flex items-center gap-3.5 px-4 py-3 rounded-full transition-all duration-200 group cursor-pointer ${
          active 
          ? 'bg-[#1A1C1E] text-white shadow-sm' 
          : 'text-[#5A6068] hover:bg-[#F4F6F7] hover:text-[#1A1C1E]'
        }`
    }
  >
    <Icon className={
      compact 
      ? `w-5 h-5 ${active ? 'text-[#58828B]' : ''}`
      : `w-4 h-4 ${active ? 'text-[#F4C7CE]' : 'group-hover:text-[#58828B] transition-colors'}`
    } />
    <span className={
      compact 
      ? `text-[10px] font-bold ${active ? 'text-[#1A1C1E]' : 'text-[#5A6068]'}`
      : "text-xs font-bold tracking-wide"
    }>
      {compact ? label.split(' ')[0] : label}
    </span>
  </button>
);

export default SidebarItem;
