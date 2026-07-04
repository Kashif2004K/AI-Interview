import React from "react";

const GlassCard = ({ children, className = "", ...rest }) => {
  return (
    <div className={`glass-card p-6 ${className}`} {...rest}>
      {children}
    </div>
  );
};

export default GlassCard;
