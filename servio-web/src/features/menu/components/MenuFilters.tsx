import {
  InputAdornment,
  MenuItem as SelectItem,
  TextField,
} from "@mui/material";
import { SearchRounded } from "@mui/icons-material";
interface Props {
  search: string;
  sort: string;
  count: number;
  onSearch: (value: string) => void;
  onSort: (value: string) => void;
}
export default function MenuFilters({
  search,
  sort,
  count,
  onSearch,
  onSort,
}: Props) {
  return (
    <div className="panel-toolbar">
      <TextField
        className="search-field"
        placeholder="Find a menu item…"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        slotProps={{
          htmlInput: { "aria-label": "Search menu items" },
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
        <span className="result-count">{count} items</span>
        <TextField
          select
          value={sort}
          onChange={(event) => onSort(event.target.value)}
          slotProps={{
            select: { inputProps: { "aria-label": "Sort menu items" } },
          }}
        >
          <SelectItem value="name">Name: A to Z</SelectItem>
          <SelectItem value="price-asc">Price: low to high</SelectItem>
          <SelectItem value="price-desc">Price: high to low</SelectItem>
        </TextField>
      </div>
    </div>
  );
}
