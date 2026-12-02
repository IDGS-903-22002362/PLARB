'use client';
import type { Copy } from '@/lib/projects';
import { uiCopy } from '@/lib/ui-copy';
import { usePreferences } from './preferences';

export function SectionHeading({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: Copy;
  description?: Copy;
}) {
  const { t } = usePreferences();
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">
          <span className="section-number">{index}</span>
          {t(uiCopy(label))}
        </span>
        <h2>{t(title)}</h2>
      </div>
      {description && <p>{t(description)}</p>}
    </div>
  );
}
