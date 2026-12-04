import {
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
  Tooltip,
} from "@mui/material";
import { SearchRounded, RefreshRounded } from "@mui/icons-material";
interface Props {
  search: string;
  period: string;
  sort: string;
  status: string;
  isFetching: boolean;
  onSearch: (value: string) => void;
  onPeriod: (value: string) => void;
  onStatus: (value: string) => void;
  onSort: (value: string) => void;
  onRefresh: () => void;
}
export default function OrderFilters({
  search,
  period,
  sort,
  status,
  onStatus,
  isFetching,
  onSearch,
  onPeriod,
  onSort,
  onRefresh,
}: Props) {
  return (
    <div className="panel-toolbar">
      <TextField
        placeholder="Exact order number"
        value={search}
        onChange={(event) => {
          onSearch(event.target.value);
        }}
        className="search-field"
        slotProps={{
          htmlInput: { "aria-label": "Search orders", maxLength: 50 },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <TextField
          select
          value={status}
          onChange={(event) => onStatus(event.target.value)}
          slotProps={{
            select: { inputProps: { "aria-label": "Filter order status" } },
          }}
        >
          <MenuItem value="all">All statuses</MenuItem>
          <MenuItem value="open">Open</MenuItem>
          <MenuItem value="completed">Completed</MenuItem>
        </TextField>
        <TextField
          select
          value={period}
          onChange={(event) => {
            onPeriod(event.target.value);
          }}
          slotProps={{
            select: {
              inputProps: { "aria-label": "Filter orders by date" },
            },
          }}
        >
          <MenuItem value="all">All time</MenuItem>
          <MenuItem value="today">Today</MenuItem>
          <MenuItem value="7">Last 7 days</MenuItem>
          <MenuItem value="30">Last 30 days</MenuItem>
        </TextField>
        <TextField
          select
          value={sort}
          onChange={(event) => {
            onSort(event.target.value);
          }}
          slotProps={{
            select: { inputProps: { "aria-label": "Sort orders" } },
          }}
        >
          <MenuItem value="newest">Newest first</MenuItem>
          <MenuItem value="oldest">Oldest first</MenuItem>
          <MenuItem value="value">Highest value</MenuItem>
        </TextField>
        <Tooltip title="Refresh orders">
          <IconButton
            aria-label="Refresh orders"
            onClick={() => void onRefresh()}
            disabled={isFetching}
          >
            <RefreshRounded fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
}
