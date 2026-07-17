import React from 'react';

interface Props {
  icone:      string;
  label:      string;
  description?:string;
  children:   React.ReactNode;
}

const ParametreItem: React.FC<Props> = ({
  icone, label, description, children
}) => (
  <div className="flex items-center justify-between py-4
                  border-b border-gray-50 last:border-0">
    <div className="flex items-center gap-3">
      <span className="text-xl w-8 text-center">{icone}</span>
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {description && (
          <p className="text-xs text-gray-400 mt-0.5">{description}</p>
        )}
      </div>
    </div>
    <div className="flex-shrink-0 ml-4">{children}</div>
  </div>
);

export default ParametreItem;