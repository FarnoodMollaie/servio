import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import { SESSION_EXPIRED_EVENT } from "../apiServices";
import { router } from "../routes";
import { queryClient } from "./queryClient";
import { theme } from "./theme";
import { userProfileKey } from "../../shared/api/useGetUserProfile";
import { ordersKey } from "../../features/orders/api/useGetOrdersList";
export default function Wrapper() {
  useEffect(() => {
    const onExpired = () => {
      queryClient.setQueryData(userProfileKey, null);
      queryClient.removeQueries({ queryKey: ordersKey });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);
  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
