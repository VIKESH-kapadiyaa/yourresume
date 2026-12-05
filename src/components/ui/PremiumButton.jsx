const PremiumButton = ({ children, onClick, variant = "primary", className = "", icon: Icon, disabled = false }) => {
  const styles = {
    primary: "bg-[#1A1C1E] text-white hover:bg-[#58828B] shadow-sm",
    secondary: "bg-[#F4F6F7] text-[#1A1C1E] hover:bg-[#E8ECEF]",
    ghost: "bg-transparent text-[#5A6068] hover:text-[#1A1C1E] hover:bg-[#F4F6F7]",
    gold: "bg-gradient-to-br from-[#58828B] to-[#466B73] text-white shadow-sm hover:brightness-105"
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-bold uppercase tracking-wider transition-all active:scale-95 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${styles[variant]} ${className}`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

export default PremiumButton;
