'use client'

import Link from 'next/link'

type ActiveTab = 'dashboard' | 'history' | 'tables' | 'settings'

interface Tab {
  key: ActiveTab
  href: (slug: string) => string
  icon: string
  label: string
}

const TABS: Tab[] = [
  { key: 'dashboard', href: (slug) => `/${slug}`,          icon: 'dashboard',         label: 'Tableau de bord' },
  { key: 'history',   href: (slug) => `/${slug}/history`,  icon: 'history',            label: 'Historique'      },
  { key: 'tables',    href: (slug) => `/${slug}/tables`,   icon: 'table_restaurant',   label: 'Tables'          },
  { key: 'settings',  href: (slug) => `/${slug}/settings`, icon: 'settings',           label: 'Paramètres'      },
]

interface Props {
  slug: string
  active: ActiveTab
}

export function BottomNav({ slug, active }: Props) {
  return (
    <nav
      className="flex shrink-0"
      style={{
        height: '56px',
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #E5E7EB',
      }}
    >
      {TABS.map((tab) => {
        const isActive = tab.key === active
        return (
          <Link
            key={tab.key}
            href={tab.href(slug)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              textDecoration: 'none',
              backgroundColor: isActive ? 'rgba(59,130,246,0.08)' : 'transparent',
              transition: 'background-color 150ms ease',
            }}
          >
            <span
              className="material-icons-outlined"
              style={{
                fontSize: 22,
                color: isActive ? 'var(--accent)' : '#9CA3AF',
              }}
            >
              {tab.icon}
            </span>
            <span
              style={{
                fontSize: 10,
                color: isActive ? 'var(--accent)' : '#9CA3AF',
                lineHeight: 1,
              }}
            >
              {tab.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
