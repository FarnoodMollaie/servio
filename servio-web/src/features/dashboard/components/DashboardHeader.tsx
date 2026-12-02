import { Button, MenuItem, TextField } from "@mui/material";
import { AddRounded, CalendarTodayOutlined } from "@mui/icons-material";
import PanelPageHeader from "../../../shared/ui/panelPageHeader";
export default function DashboardHeader({
  days,
  onDays,
  onAdd,
}: {
  days: number;
  onDays: (value: number) => void;
  onAdd: () => void;
}) {
  return (
    <PanelPageHeader
      eyebrow="A FRESH PERSPECTIVE"
      title={
        <>
          Your restaurant, at a glance<span className="heading-dot">.</span>
        </>
      }
      subtitle="Here’s what’s been happening in your restaurant."
    >
      <TextField
        select
        value={days}
        onChange={(event) => onDays(Number(event.target.value))}
        slotProps={{
          input: {
            startAdornment: (
              <CalendarTodayOutlined
                sx={{ fontSize: 16, mr: 1.2, color: "#78857d" }}
              />
            ),
          },
          select: { inputProps: { "aria-label": "Dashboard date range" } },
        }}
      >
        <MenuItem value={7}>Last 7 days</MenuItem>
        <MenuItem value={30}>Last 30 days</MenuItem>
        <MenuItem value={90}>Last 90 days</MenuItem>
      </TextField>
      <Button variant="contained" startIcon={<AddRounded />} onClick={onAdd}>
        New order
      </Button>
    </PanelPageHeader>
  );
}
