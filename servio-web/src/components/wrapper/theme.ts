import { createTheme } from "@mui/material/styles";
export const theme = createTheme({
  palette: {
    primary: { main: "#197354", dark: "#10543e", light: "#e9f5ef" },
    secondary: { main: "#d88745" },
    background: { default: "#f6f8fa", paper: "#ffffff" },
    text: { primary: "#192a25", secondary: "#748079" },
    error: { main: "#ca4e4e" },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    fontSize: 14,
    button: { textTransform: "none", fontWeight: 600 },
    h1: { fontFamily: "Manrope, sans-serif", fontWeight: 750 },
    h2: { fontFamily: "Manrope, sans-serif", fontWeight: 750 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 42, borderRadius: 9, paddingInline: 18 },
        outlined: { borderColor: "#dde4df", color: "#35483f" },
      },
    },
    MuiTextField: { defaultProps: { size: "small" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { background: "#fff", fontSize: 14 },
        notchedOutline: { borderColor: "#e0e6e2" },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 18 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "#edf0ed", fontSize: 14 },
        head: {
          color: "#77837c",
          fontWeight: 500,
          backgroundColor: "#fafcfb",
          whiteSpace: "nowrap",
        },
      },
    },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});
