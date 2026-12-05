const InputWrapper = ({ label, children }) => (
  <div className="flex flex-col gap-1.5 mb-5">
    <label className="text-[11px] font-bold uppercase tracking-widest text-[#58828B] ml-1">
      {label}
    </label>
    {children}
  </div>
);

export default InputWrapper;
