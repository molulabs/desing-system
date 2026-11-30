import { Badge } from '@molulabs/ds';

export const Tones = () => (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
    <Badge value={3} />
    <Badge value={128} />
    <Badge value={2} tone="chrome" />
    <Badge value={5} size="sm" />
    <Badge dot />
  </div>
);

// Over an icon: the parent is relative, the badge absolute
export const OnIcon = () => (
  <div style={{ display: 'flex', gap: 24, alignItems: 'center', padding: 8 }}>
    <span style={{ position: 'relative', lineHeight: 0 }}>
      <i className="ti ti-bell" style={{ fontSize: 23, color: 'var(--ink-2)' }} />
      <Badge value={4} size="sm" style={{ position: 'absolute', top: -3, right: -8 }} />
    </span>
    <span style={{ position: 'relative', lineHeight: 0 }}>
      <i className="ti ti-inbox" style={{ fontSize: 23, color: 'var(--ink-2)' }} />
      <Badge dot style={{ position: 'absolute', top: -1, right: -2 }} />
    </span>
  </div>
);
