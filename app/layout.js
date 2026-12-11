import '@fontsource-variable/inter';
import './globals.css';
import Providers from './providers';

export const metadata = {
  title: { default: 'The Harvard Academy - Fee Manager', template: '%s · Fee Manager' },
  description: 'Academy ki fee aur students manage karne ka app',
  applicationName: 'Fee Manager',
  appleWebApp: { capable: true, title: 'Fee Manager', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  icons: { icon: '/logo.png', apple: '/icon-192.png' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  minimumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#f8fafc',
};

// Page paint hone se pehle theme lagao (dark mode mein safed flash na ho)
const themeInit = `try{var t=localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t);if(t==='dark'){var m=document.querySelector('meta[name="theme-color"]');m&&m.setAttribute('content','#0b1220')}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
