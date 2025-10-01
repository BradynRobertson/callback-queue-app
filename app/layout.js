import './globals.css'

export const metadata = {
  title: 'Callback Queue',
  description: 'A simple callback queue tool',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
