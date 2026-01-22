import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

const baseClasses =
  "h-11 px-4 rounded-xl font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-300";

const variants: Record<string, string> = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  secondary: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100"
};

const Button: React.FC<ButtonProps> = ({ variant = "primary", className, ...props }) => {
  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${className ?? ""}`}
      {...props}
    />
  );
};

export default Button;
