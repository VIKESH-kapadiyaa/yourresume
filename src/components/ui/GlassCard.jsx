const GlassCard = ({ children, className = "" }) => (
  <div className={`bg-[#F4F6F7] border border-[#E8ECEF] rounded-[1.5rem] ${className}`}>
    {children}
  </div>
);

export default GlassCard;
