import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: `
          html, body, #root {
            min-height: 100%;
            width: 100%;
            margin: 0;
            padding: 0;
            background-color: #F1F5F9;
          }
          body {
            min-height: 100vh;
            color: #0F172A;
            font-family: Arial, sans-serif;
          }
          * {
            box-sizing: border-box;
          }
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
