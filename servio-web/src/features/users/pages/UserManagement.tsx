import { useState } from "react";
import { Button, InputAdornment, MenuItem, TextField } from "@mui/material";
import { AddRounded, SearchRounded } from "@mui/icons-material";
import PanelPageHeader from "../../../shared/ui/panelPageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "../../../shared/ui/feedback";
import { useToast } from "../../../shared/hooks/useToast";
import { useGetUsers } from "../api/useGetUsers";
import CreateUserForm from "../components/CreateUserForm";
import UserList from "../components/UserList";

const UserManagement = () => {
  const users = useGetUsers();
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const { notify, toast } = useToast();
  const query = search.trim().toLowerCase();
  const filtered = (users.data ?? []).filter(
    (user) =>
      (role === "all" || user.role === role) &&
      `${user.firstName} ${user.lastName} ${user.email}`
        .toLowerCase()
        .includes(query),
  );

  return (
    <>
      <PanelPageHeader
        eyebrow="THE PEOPLE BEHIND GOOD SERVICE"
        title="User management"
        subtitle="Give your team access to the restaurant workspace."
      >
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => setIsAdding(true)}
        >
          Add user
        </Button>
      </PanelPageHeader>
      {users.isPending ? (
        <PageSkeleton />
      ) : users.isError ? (
        <ErrorState error={users.error} retry={() => void users.refetch()} />
      ) : (
        <section className="panel" aria-label="User management">
          <div className="panel-toolbar">
            <TextField
              className="search-field"
              sx={{ "& .MuiInputBase-root": { minHeight: 40 } }}
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              slotProps={{
                htmlInput: { "aria-label": "Search users" },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRounded fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <div className="flex items-center gap-4">
              <span className="result-count" role="status">
                {filtered.length} {filtered.length === 1 ? "user" : "users"}
              </span>
              <TextField
                select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                slotProps={{
                  select: {
                    inputProps: { "aria-label": "Filter users by role" },
                  },
                }}
              >
                <MenuItem value="all">All roles</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
              </TextField>
            </div>
          </div>
          {filtered.length ? (
            <UserList users={filtered} />
          ) : (
            <EmptyState
              title={
                users.data.length
                  ? "No users found"
                  : "Bring your team together"
              }
              description={
                users.data.length
                  ? "Try a different name, email, or role."
                  : "Add your first user to give them access to the workspace."
              }
              action={
                users.data.length ? (
                  <Button
                    onClick={() => {
                      setSearch("");
                      setRole("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    startIcon={<AddRounded />}
                    onClick={() => setIsAdding(true)}
                  >
                    Add user
                  </Button>
                )
              }
            />
          )}
        </section>
      )}
      {isAdding && (
        <CreateUserForm
          onClose={() => setIsAdding(false)}
          onSaved={() => {
            setIsAdding(false);
            setSearch("");
            setRole("all");
            notify("User added successfully.");
          }}
        />
      )}
      {toast}
    </>
  );
};

export default UserManagement;
