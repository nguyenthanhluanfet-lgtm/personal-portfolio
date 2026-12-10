import React from 'react';
import { SkillCategory, SkillItem } from '../../types/portfolio';
import { ShowcaseIcon } from '../admin/ShowcaseIcon';

interface ToolkitProps {
  categories: SkillCategory[];
  sectionTitle?: string;
  sectionDescription?: string;
}

function getNormalizedItems(cat: SkillCategory, catIndex: number): SkillItem[] {
  if (cat.skillItems && cat.skillItems.length > 0) {
    return [...cat.skillItems]
      .filter((item) => item.name.trim())
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }
  return (cat.skills || [])
    .filter((s) => s.trim())
    .map((name, idx) => ({
      id: `sk-${catIndex}-${idx}`,
      name,
      description: '',
      icon: '',
      displayOrder: idx + 1,
    }));
}

export const Toolkit: React.FC<ToolkitProps> = ({
  categories,
  sectionTitle,
  sectionDescription,
}) => {
  const orderedCategories = [...categories].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );

  const gridVariantClass =
    orderedCategories.length === 1
      ? 'cols-1'
      : orderedCategories.length === 2
      ? 'cols-2'
      : 'cols-3';

  return (
    <section className="page-shell skills-section" id="skills">
      <div className="section-head">
        <div>
          <div className="section-index mono">03 / Toolkit</div>
          <h2>{sectionTitle?.trim() || 'Công cụ & kỹ năng.'}</h2>
        </div>
        <p className="section-description">
          {sectionDescription?.trim() ||
            'Một số công nghệ và phương pháp mình thường sử dụng trong quá trình học, làm dự án.'}
        </p>
      </div>

      <div className={`skills-grid ${gridVariantClass}`}>
        {orderedCategories.map((cat, idx) => {
          const items = getNormalizedItems(cat, idx);
          return (
            <div key={cat.id || idx} className="skill-column">
              <h3>{cat.title}</h3>
              {cat.description?.trim() && (
                <p className="skill-cat-desc">{cat.description}</p>
              )}
              <div className="skill-list">
                {items.map((item) => {
                  const hasExtras = Boolean(item.icon?.trim() || item.description?.trim());
                  if (!hasExtras) {
                    return <span key={item.id}>{item.name}</span>;
                  }
                  return (
                    <div key={item.id} className="skill-item-rich">
                      <div className="skill-item-head">
                        {item.icon?.trim() && <ShowcaseIcon icon={item.icon} size={13} />}
                        <span>{item.name}</span>
                      </div>
                      {item.description?.trim() && (
                        <small className="skill-item-desc">{item.description}</small>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
