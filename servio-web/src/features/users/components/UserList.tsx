import {
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useCurrentUser } from "../../../shared/hooks/useCurrentUser";
import { dateTime } from "../../../shared/utils/format";
import type { ManagedUser } from "../types/user.schema";

export default function UserList({ users }: { users: ManagedUser[] }) {
  const currentUser = useCurrentUser();
  return (
    <TableContainer>
      <Table aria-label="Users" sx={{ minWidth: 620 }}>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Email address</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Joined</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow hover key={user._id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: "primary.light",
                      color: "primary.dark",
                      fontSize: 13,
                    }}
                  >
                    {`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()}
                  </Avatar>
                  <div className="min-w-0">
                    <strong className="break-words">
                      {user.firstName} {user.lastName}
                    </strong>
                    {user._id === currentUser._id && (
                      <span className="cell-secondary">You</span>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap">{user.email}</TableCell>
              <TableCell>
                <Chip
                  label={user.role === "admin" ? "Admin" : "Staff"}
                  color={user.role === "admin" ? "primary" : "default"}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {dateTime(user.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
