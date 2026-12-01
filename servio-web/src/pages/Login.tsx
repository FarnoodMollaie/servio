import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import {
  VisibilityOffRounded,
  VisibilityRounded,
  RestaurantRounded,
  CheckRounded,
} from "@mui/icons-material";
import { z } from "zod";
import { api, useSession } from "../lib/api";
import { loginSchema, userSchema } from "../lib/schemas";
import { Brand, ErrorState, Loading } from "../components/Common";

export default function Login() {
  const session = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useMutation({
    mutationFn: async (body: z.infer<typeof loginSchema>) => {
      await api.post("/auth/login", body);
      const data = z
        .object({ user: userSchema.nullable() })
        .parse((await api.get("/session")).data);
      if (!data.user)
        throw new Error(
          "Sign-in succeeded, but the server could not validate the session. Please contact your administrator.",
        );
      return data.user;
    },
    onSuccess: (user) => {
      client.removeQueries({ queryKey: ["orders"] });
      client.setQueryData(["session"], user);
      const requested = location.state?.from;
      const allowed =
        user.role === "admin"
          ? ["/app/dashboard", "/app/orders", "/app/menu"]
          : ["/app/orders"];
      navigate(
        allowed.includes(requested)
          ? requested
          : user.role === "admin"
            ? "/app/dashboard"
            : "/app/orders",
        { replace: true },
      );
    },
  });
  if (session.isPending) return <Loading full />;
  if (session.data)
    return (
      <Navigate
        to={session.data.role === "admin" ? "/app/dashboard" : "/app/orders"}
        replace
      />
    );
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = loginSchema.safeParse({ email: email.trim(), password });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path[0], issue.message]),
        ),
      );
      return;
    }
    setErrors({});
    login.mutate(result.data);
  }
  return (
    <div className="login-page">
      <div className="login-story">
        <Link to="/" className="brand-link">
          <Brand light />
        </Link>
        <div className="story-content">
          <span className="story-eyebrow">A LITTLE CALM IN THE KITCHEN</span>
          <h1>
            Good food.
            <br />
            Great service.
            <br />
            <span>All in one place.</span>
          </h1>
          <p>
            From the first order to the last plate, keep your restaurant running
            beautifully.
          </p>
          <div className="story-benefits">
            {[
              "Every order, organized",
              "Your menu, always up to date",
              "A clearer view of your restaurant",
            ].map((text) => (
              <span key={text}>
                <CheckRounded fontSize="small" />
                {text}
              </span>
            ))}
          </div>
        </div>
        <div className="story-footer">
          <RestaurantRounded />
          Made for the people behind the plate.
        </div>
        <div className="story-ring ring-one" />
        <div className="story-ring ring-two" />
      </div>
      <div className="login-panel">
        <Link className="login-menu-link" to="/">
          Explore the menu
        </Link>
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
            {session.isError && !login.isError ? (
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
        <p className="login-copyright">
          A little more organized. A lot more hospitable.
        </p>
      </div>
    </div>
  );
}
