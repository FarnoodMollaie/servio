import { useState } from "react";
import type { FormEvent } from "react";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { VisibilityOffRounded, VisibilityRounded } from "@mui/icons-material";
import { useLogin } from "../api/useLogin";
import { loginSchema } from "../types/auth.schema";
import { fieldErrors } from "../../../shared/utils/validation";
import { ErrorState } from "../../../shared/ui/feedback";
export default function LoginForm({ sessionError }: { sessionError: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const login = useLogin();
  function submit(event: FormEvent) {
    event.preventDefault();
    const result = loginSchema.safeParse({ email: email.trim(), password });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    login.mutate(result.data);
  }
  return (
    <div className="login-form-wrap">
      <span className="section-eyebrow">WELCOME TO SERVIO</span>
      <h2>A fresh start to your shift.</h2>
      <p className="login-intro">Sign in to your restaurant workspace.</p>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <TextField
          label="Email address"
          autoComplete="username"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={Boolean(errors.email)}
          helperText={errors.email}
          fullWidth
          required
        />
        <TextField
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={Boolean(errors.password)}
          helperText={errors.password}
          fullWidth
          required
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <VisibilityOffRounded fontSize="small" />
                    ) : (
                      <VisibilityRounded fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        {login.isError ? <ErrorState error={login.error} /> : null}
        {sessionError && !login.isError ? (
          <Alert severity="warning">
            The server is unavailable. You can try signing in again.
          </Alert>
        ) : null}
        <Button
          variant="contained"
          type="submit"
          size="large"
          disabled={login.isPending}
        >
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="login-help">
        Need an account or help signing in?
        <br />
        Contact your restaurant administrator.
      </p>
    </div>
  );
}
