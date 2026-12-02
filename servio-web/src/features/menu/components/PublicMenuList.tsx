import { RestaurantMenuRounded } from "@mui/icons-material";
import type { MenuItem } from "../types/menu.types";
import { money } from "../../../shared/utils/format";
export default function PublicMenuList({ items }: { items: MenuItem[] }) {
  return (
    <div className="public-dishes">
      {items.map((item, index) => (
        <article className="public-dish" key={item._id}>
          <span className={`public-dish-icon dish-color-${index % 4}`}>
            <RestaurantMenuRounded />
          </span>
          <div className="min-w-0 flex-1">
            <h3>{item.title}</h3>
            <span>{item.description || "From our kitchen to your table"}</span>
          </div>
          <strong>{money(item.price)}</strong>
        </article>
      ))}
    </div>
  );
}
