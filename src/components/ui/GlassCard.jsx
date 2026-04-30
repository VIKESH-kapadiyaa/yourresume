import React from 'react';

const GlassCard = ({ children, className = "" }) => (
  <div className={`bg-white/70 backdrop-blur-md border border-white/40 shadow-xl rounded-2xl ${className}`}>
    {children}
  </div>
);

export default GlassCard;
