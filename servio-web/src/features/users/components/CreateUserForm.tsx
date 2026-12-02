import { useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
} from "@mui/material";
import {
  CloseRounded,
  VisibilityOffRounded,
  VisibilityRounded,
} from "@mui/icons-material";
import { ErrorState } from "../../../shared/ui/feedback";
import { fieldErrors } from "../../../shared/utils/validation";
import { useCreateUser } from "../api/useCreateUser";
import { createUserSchema } from "../types/user.schema";
import type { CreateUserInput } from "../types/user.schema";

export default function CreateUserForm({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState<CreateUserInput>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "staff",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const mutation = useCreateUser();

  function update(field: keyof CreateUserInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    mutation.reset();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (mutation.isPending) return;
    const result = createUserSchema.safeParse(values);
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    mutation.mutate(result.data, { onSuccess: onSaved });
  }

  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="create-user-title"
    >
      <form onSubmit={submit} noValidate aria-busy={mutation.isPending}>
        <DialogTitle
          id="create-user-title"
          component="div"
          className="dialog-heading"
        >
          <div>
            <span className="section-eyebrow">GROW YOUR TEAM</span>
            <h2>Add a user</h2>
          </div>
          <IconButton
            aria-label="Close user form"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <div className="flex flex-col gap-6 py-3">
            <TextField
              label="First name"
              autoComplete="given-name"
              value={values.firstName}
              onChange={(event) => update("firstName", event.target.value)}
              error={Boolean(errors.firstName)}
              helperText={errors.firstName}
              disabled={mutation.isPending}
              required
              autoFocus
              fullWidth
              size="medium"
            />
            <TextField
              label="Last name"
              autoComplete="family-name"
              value={values.lastName}
              onChange={(event) => update("lastName", event.target.value)}
              error={Boolean(errors.lastName)}
              helperText={errors.lastName}
              disabled={mutation.isPending}
              required
              fullWidth
              size="medium"
            />
            <TextField
              label="Email address"
              type="email"
              autoComplete="off"
              value={values.email}
              onChange={(event) => update("email", event.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
              disabled={mutation.isPending}
              required
              fullWidth
              size="medium"
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => update("password", event.target.value)}
              error={Boolean(errors.password)}
              helperText={errors.password || "Use at least 8 characters."}
              disabled={mutation.isPending}
              required
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((current) => !current)}
                        disabled={mutation.isPending}
                      >
                        {showPassword ? (
                          <VisibilityOffRounded />
                        ) : (
                          <VisibilityRounded />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              size="medium"
            />
            <TextField
              label="Role"
              select
              value={values.role}
              onChange={(event) => update("role", event.target.value)}
              error={Boolean(errors.role)}
              helperText={
                errors.role ||
                (values.role === "admin"
                  ? "Admins can manage the menu, orders, and users."
                  : "Staff can view and manage orders.")
              }
              disabled={mutation.isPending}
              required
              fullWidth
              size="medium"
            >
              <MenuItem value="staff">Staff</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
            {mutation.isError && <ErrorState error={mutation.error} />}
          </div>
        </DialogContent>
        <DialogActions className="p-5">
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Adding user..." : "Create user"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
