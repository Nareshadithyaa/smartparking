export const metadata = {
  title: 'Smart Parking Finder',
  description: 'Visualize uninformed vs informed search algorithms with an interactive parking lot game.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#1a1a2e' }}>
        {children}
      </body>
    </html>
  )
}
