import React from 'react';

const PremiumButton = ({ children, onClick, variant = "primary", className = "", icon: Icon, disabled = false }) => {
  const styles = {
    primary: "bg-zinc-900 text-white hover:bg-black shadow-lg shadow-zinc-200",
    secondary: "bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 shadow-sm",
    ghost: "bg-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100",
    gold: "bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-md hover:brightness-105"
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

export default PremiumButton;
