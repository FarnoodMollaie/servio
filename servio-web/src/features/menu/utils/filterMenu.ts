import type { MenuItem } from "../types/menu.types";
export function filterMenu(items: MenuItem[], search: string, sort: string) {
  return items
    .filter((item) =>
      (item.title + " " + item.description)
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "price-asc" || sort === "price"
        ? a.price - b.price
        : sort === "price-desc"
          ? b.price - a.price
          : a.title.localeCompare(b.title),
    );
}
