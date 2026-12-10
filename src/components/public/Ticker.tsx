import React from 'react';

interface TickerProps {
  items: string[];
}

export const Ticker: React.FC<TickerProps> = ({ items }) => {
  return (
    <div className="page-shell ticker mono" aria-label="Lĩnh vực quan tâm">
      {items.map((item, index) => {
        // Match format like "01 Embedded systems"
        const parts = item.match(/^(\d{2})\s*(.*)$/);
        if (parts) {
          return (
            <span key={index}>
              <b>{parts[1]}</b> {parts[2]}
            </span>
          );
        }
        return (
          <span key={index}>
            <b>{String(index + 1).padStart(2, '0')}</b> {item}
          </span>
        );
      })}
    </div>
  );
};
