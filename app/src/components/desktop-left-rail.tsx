import { useState } from 'react';
import { iconFallbackURL, iconURL } from '../lib/fashion';

type ItemSex = 'm' | 'f' | 'u';

export interface LeftRailBannerCard {
  id: string;
  label: string;
  type: 'crate' | 'style-coupon' | 'shop' | 'covers';
  typeLabel: string;
  start: string | null;
  end: string | null;
  note?: string;
  daysLeft: number | null;
  statusText: string;
  isActive: boolean;
  isUpcoming?: boolean;
  items: Array<{ id: number; name: string; sub: string; rate?: string; isHair?: boolean; sex?: ItemSex; sexMismatch?: number }>;
}

export interface LeftRailWornItem {
  slot: string;
  slotLabel: string;
  id: number;
  name: string;
  img: string;
  statusLabel: string;
  statusKind: 'live' | 'unreleased' | 'past' | 'classic' | 'starter';
  removable: boolean;
  sub?: string;
}

export interface UnreleasedPoolSummary {
  total: number;
  hairCount: number;
  faceCount: number;
  equipCount: number;
  thumbs: Array<{ id: number; name: string; sub: string; isHair?: boolean; sex?: ItemSex }>;
  tryItems: Array<{ id: number; sub: string; sex?: ItemSex }>;
}

function shortRange(start: string | null, end: string | null): string {
  const fmt = (d: string) => {
    const [, m, day] = d.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[Number(m) - 1] ?? m} ${Number(day)}`;
  };
  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `${fmt(start)} – ongoing`;
  return 'Not scheduled yet';
}

export function DesktopLeftRail(props: {
  bannerCards: LeftRailBannerCard[];
  unreleased: UnreleasedPoolSummary;
  activeBannerId: string | null;
  hairCol: number;
  wornItems: LeftRailWornItem[];
  onSelectBanner: (bannerId: string | null) => void;
  onTrySet: (bannerId: string, items: Array<{ id: number; isHair?: boolean; sub: string; sex?: ItemSex }>) => void;
  onWearItem: (id: number, sub: string, isHair?: boolean) => void;
  onRemoveEquip: (id: number, sub: string) => void;
  onGoHome: () => void;
}) {
  const [mode, setMode] = useState<'drops' | 'wearing'>('drops');
  const [dropTab, setDropTab] = useState<'live' | 'upcoming' | 'past'>('live');

  const liveCards = props.bannerCards
    .filter((c) => c.isActive && !c.isUpcoming)
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));
  const upcomingCards = props.bannerCards.filter((c) => c.isUpcoming);
  const pastCards = props.bannerCards.filter((c) => !c.isActive && !c.isUpcoming);

  const thumbUrl = (it: { id: number; isHair?: boolean }) =>
    iconURL(it.isHair ? it.id * 10 + props.hairCol : it.id);

  const renderCard = (card: LeftRailBannerCard, kind: 'live' | 'upcoming' | 'past') => {
    const isSel = props.activeBannerId === card.id;
    const urgent = kind === 'live' && card.daysLeft != null && card.daysLeft <= 4;
    const badgeClass = kind === 'upcoming'
      ? 'lr-badge upcoming'
      : kind === 'past'
        ? 'lr-badge past'
        : urgent
          ? 'lr-badge urgent'
          : card.type === 'shop' || card.type === 'covers'
            ? 'lr-badge season'
            : 'lr-badge live';
    const badgeText = kind === 'upcoming'
      ? 'Coming up'
      : kind === 'past'
        ? 'Ended'
        : urgent && card.daysLeft != null
          ? (card.daysLeft <= 1 ? 'Ends today' : `Ends in ${card.daysLeft}d`)
          : card.daysLeft != null
            ? `Live · ${card.daysLeft}d left`
            : 'Live';

    const thumbs = card.items.slice(0, 4);
    return (
      <article key={card.id} className={'lr-card' + (isSel ? ' selected' : '') + (kind === 'upcoming' ? ' upcoming' : '')}>
        <div className="lr-card-head">
          <span className={badgeClass}>{badgeText}</span>
          <span className="lr-dates">{shortRange(card.start, card.end)}</span>
        </div>
        <h3 className="lr-title">{card.label}</h3>
        {card.note && <p className="lr-meta">{card.note}</p>}
        {thumbs.length > 0 && (
          <div className="lr-thumbs">
            {thumbs.map((it) => (
              <button
                key={`${it.isHair ? 'h' : 'i'}-${it.id}`}
                type="button"
                className="lr-thumb"
                title={`Try ${it.name}`}
                aria-label={`Try ${it.name}`}
                onClick={() => props.onWearItem(it.isHair ? it.id * 10 + props.hairCol : it.id, it.sub, it.isHair)}
              >
                <img
                  src={thumbUrl(it)}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  onError={(e) => {
                    const next = iconFallbackURL(e.currentTarget.src);
                    if (next) e.currentTarget.src = next;
                  }}
                />
              </button>
            ))}
            {card.items.length > 4 && <span className="lr-more">+{card.items.length - 4}</span>}
          </div>
        )}
        <div className="lr-actions">
          <button
            type="button"
            className={'lr-btn-soft' + (isSel ? ' on' : '')}
            onClick={() => props.onSelectBanner(isSel ? null : card.id)}
          >
            {isSel ? '✓ Filtering closet' : 'Browse items →'}
          </button>
          {card.items.length > 0 && (
            <button
              type="button"
              className="lr-btn-accent"
              onClick={() => props.onTrySet(card.id, card.items)}
            >
              Try set
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <aside id="left-rail" aria-label="Rotations and equipped items">
      <div className="lr-top">
        <div className="lr-brand-row">
          <button type="button" className="brand-home" onClick={props.onGoHome} aria-label="Classic Closet: back to the main closet">
            <img className="brand-leaf" src="/leaf.png" alt="" width="20" height="20" />
            <span>Classic Closet</span>
          </button>
          <a className="site-credit" href="https://builtby.win/ston" target="_blank" rel="noopener noreferrer">by ston</a>
        </div>
        <div className="lr-mode-tabs" role="tablist" aria-label="Left panel view">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'drops'}
            className={mode === 'drops' ? 'active' : undefined}
            onClick={() => setMode('drops')}
          >
            Drops &amp; Coming Up <span className="lr-count">{liveCards.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'wearing'}
            className={mode === 'wearing' ? 'active' : undefined}
            onClick={() => setMode('wearing')}
          >
            Wearing <span className="lr-count">{props.wornItems.length}</span>
          </button>
        </div>
      </div>

      {mode === 'drops' ? (
        <>
          <div className="lr-subtabs" role="tablist" aria-label="Rotation status">
            <button type="button" role="tab" aria-selected={dropTab === 'live'} className={'lr-subtab' + (dropTab === 'live' ? ' active' : '')} onClick={() => setDropTab('live')}>
              Live ({liveCards.length})
            </button>
            <button type="button" role="tab" aria-selected={dropTab === 'upcoming'} className={'lr-subtab' + (dropTab === 'upcoming' ? ' active' : '')} onClick={() => setDropTab('upcoming')}>
              Coming Up
            </button>
            <button type="button" role="tab" aria-selected={dropTab === 'past'} className={'lr-subtab' + (dropTab === 'past' ? ' active' : '')} onClick={() => setDropTab('past')}>
              Past ({pastCards.length})
            </button>
          </div>
          <div className="lr-scroll">
            {dropTab === 'live' && liveCards.map((c) => renderCard(c, 'live'))}
            {dropTab === 'upcoming' && (
              <>
                {upcomingCards.map((c) => renderCard(c, 'upcoming'))}
                <article className={'lr-card upcoming' + (props.activeBannerId === 'unreleased' ? ' selected' : '')}>
                  <div className="lr-card-head">
                    <span className="lr-badge upcoming">UNRELEASED · PREVIEW ONLY</span>
                    <span className="lr-dates">{props.unreleased.total} items</span>
                  </div>
                  <h3 className="lr-title">Not Released Yet (NX Pool)</h3>
                  <p className="lr-meta">
                    In client files, not in Cash Shop yet — {props.unreleased.equipCount} NX equips, {props.unreleased.hairCount} hairs, {props.unreleased.faceCount} faces.
                  </p>
                  {props.unreleased.thumbs.length > 0 && (
                    <div className="lr-thumbs">
                      {props.unreleased.thumbs.map((it) => (
                        <button
                          key={`u-${it.id}`}
                          type="button"
                          className="lr-thumb unreleased"
                          title={`Preview unreleased: ${it.name}`}
                          aria-label={`Preview unreleased ${it.name}`}
                          onClick={() => props.onWearItem(it.isHair ? it.id * 10 + props.hairCol : it.id, it.sub, it.isHair)}
                        >
                          <img
                            src={thumbUrl(it)}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            onError={(e) => {
                              const next = iconFallbackURL(e.currentTarget.src);
                              if (next) e.currentTarget.src = next;
                            }}
                          />
                        </button>
                      ))}
                      {props.unreleased.total > props.unreleased.thumbs.length && (
                        <span className="lr-more">+{props.unreleased.total - props.unreleased.thumbs.length}</span>
                      )}
                    </div>
                  )}
                  <div className="lr-actions">
                    <button
                      type="button"
                      className={'lr-btn-soft' + (props.activeBannerId === 'unreleased' ? ' on' : '')}
                      onClick={() => props.onSelectBanner(props.activeBannerId === 'unreleased' ? null : 'unreleased')}
                    >
                      {props.activeBannerId === 'unreleased' ? '✓ Filtering unreleased' : 'Browse unreleased →'}
                    </button>
                    {props.unreleased.tryItems.length > 0 && (
                      <button
                        type="button"
                        className="lr-btn-accent"
                        onClick={() => props.onTrySet('unreleased', props.unreleased.tryItems)}
                      >
                        Try preview
                      </button>
                    )}
                  </div>
                </article>
              </>
            )}
            {dropTab === 'past' && pastCards.map((c) => renderCard(c, 'past'))}
          </div>
        </>
      ) : (
        <div className="lr-scroll">
          {props.wornItems.map((w) => (
            <div key={`${w.slot}-${w.id}`} className={'lr-wear-row' + (w.statusKind === 'unreleased' ? ' unreleased' : '')}>
              <div className="lr-wear-icon">
                <img
                  src={w.img}
                  alt=""
                  draggable={false}
                  onError={(e) => {
                    const next = iconFallbackURL(e.currentTarget.src);
                    if (next) e.currentTarget.src = next;
                  }}
                />
              </div>
              <div className="lr-wear-info">
                <div className="lr-wear-slot">{w.slotLabel}</div>
                <div className="lr-wear-name">{w.name}</div>
                <span className={'lr-wear-status ' + w.statusKind}>{w.statusLabel}</span>
              </div>
              {w.removable && w.sub && (
                <button
                  type="button"
                  className="lr-wear-rm"
                  aria-label={`Remove ${w.name}`}
                  title={`Remove ${w.name}`}
                  onClick={() => props.onRemoveEquip(w.id, w.sub!)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
