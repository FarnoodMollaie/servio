import { InputAdornment, MenuItem, TextField } from "@mui/material";
import { SearchRounded } from "@mui/icons-material";
export default function PublicMenuFilters({
  search,
  sort,
  onSearch,
  onSort,
}: {
  search: string;
  sort: string;
  onSearch: (value: string) => void;
  onSort: (value: string) => void;
}) {
  return (
    <div className="public-menu-tools">
      <TextField
        className="public-search"
        placeholder="What are you craving?"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        slotProps={{
          htmlInput: { "aria-label": "Search the menu" },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField
        select
        value={sort}
        onChange={(event) => onSort(event.target.value)}
        slotProps={{
          select: { inputProps: { "aria-label": "Sort dishes" } },
        }}
      >
        <MenuItem value="name">Name: A to Z</MenuItem>
        <MenuItem value="price">Price: low to high</MenuItem>
        <MenuItem value="price-desc">Price: high to low</MenuItem>
      </TextField>
    </div>
  );
}
