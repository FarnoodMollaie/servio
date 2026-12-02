import { useState } from "react";
import { Alert, Snackbar } from "@mui/material";
export function useToast() {
  const [message, setMessage] = useState("");
  return {
    notify: setMessage,
    toast: (
      <Snackbar
        open={Boolean(message)}
        autoHideDuration={4000}
        onClose={() => setMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setMessage("")}
        >
          {message}
        </Alert>
      </Snackbar>
    ),
  };
}
