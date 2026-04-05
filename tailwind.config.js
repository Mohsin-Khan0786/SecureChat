/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wa: {
          dark: '#111b21',
          sidebar: '#111b21',
          sidebarHeader: '#202c33',
          panel: '#0b141a',
          green: '#00a884',
          sent: '#005c4b',
          received: '#202c33',
          hover: '#2a3942',
          text: '#e9edef',
          textMuted: '#8696a0',
          border: '#222d34',
          icon: '#aebac1'
        }
      }
    },
  },
  plugins: [],
}
