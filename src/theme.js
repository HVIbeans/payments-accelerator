import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    background: { default: '#f4f6f7', paper: '#ffffff' },
    primary: { main: '#0d7a72', dark: '#0a655f', light: '#e6f0f0', contrastText: '#ffffff' },
    secondary: { main: '#7a5fd0', dark: '#4c2fa0', light: '#ece5fb', contrastText: '#ffffff' },
    success: { main: '#0a7a55', dark: '#0a5c43', light: '#e6f4f0', contrastText: '#ffffff' },
    warning: { main: '#a1671c', dark: '#6b5313', light: '#fbf1de', contrastText: '#ffffff' },
    error: { main: '#b8482e', contrastText: '#ffffff' },
    text: { primary: '#1c2b30', secondary: '#5f7477', disabled: '#90a3a5' },
    divider: '#e3ebec',
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  shape: { borderRadius: 8 },
});

export const brand = {
  headerBg: '#0e3a45',
  headerText: '#eef7f8',
  logoAccent: '#5fd0c7',
  internalBadgeBg: '#134a57',
  internalBadgeText: '#b9ece5',
  standardBadgeBg: '#0a2b33',
  standardBadgeText: '#8fd8cf',
  subtitleText: '#a9c7c9',
  narrativeBg: '#133c3f',
  narrativeText: '#d9efec',
  codeBg: '#10262a',
  codeText: '#d5e9e6',
  copyBtnBg: '#1c2b30',
  copyBtnBorder: '#35494c',
  copyBtnText: '#d5e9e6',
  copiedColor: '#7ee0c9',
};
