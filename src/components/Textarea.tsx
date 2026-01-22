import React from "react";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, className, ...props }, ref) => {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      {label && <span>{label}</span>}
      <textarea
        ref={ref}
        className={`min-h-[120px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-brand-200 ${
          className ?? ""
        }`}
        {...props}
      />
    </label>
  );
});

Textarea.displayName = "Textarea";

export default Textarea;
