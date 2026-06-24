import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RestoApp — Comptoir',
  description: 'Affichage comptoir restaurant',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Outlined" rel="stylesheet" />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
