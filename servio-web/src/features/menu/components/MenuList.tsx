import { IconButton, Tooltip } from "@mui/material";
import {
  DeleteOutlineRounded,
  EditOutlined,
  RestaurantMenuRounded,
} from "@mui/icons-material";
import type { MenuItem } from "../types/menu.types";
import { dateTime, money } from "../../../shared/utils/format";
interface Props {
  items: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}
export default function MenuList({ items, onEdit, onDelete }: Props) {
  return (
    <div className="menu-grid">
      {items.map((item, index) => (
        <article className="menu-item-card" key={item._id}>
          <div className={`dish-icon dish-color-${index % 4}`}>
            <RestaurantMenuRounded />
          </div>
          <div className="menu-item-info">
            <h2>{item.title}</h2>
            <p>{money(item.price)}</p>
            <p className="menu-item-description">{item.description}</p>
            <span>Updated {dateTime(item.updatedAt ?? item.createdAt)}</span>
          </div>
          <div className="menu-item-actions">
            <Tooltip title="Edit item">
              <IconButton
                size="small"
                aria-label={`Edit ${item.title}`}
                onClick={() => onEdit(item)}
              >
                <EditOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete item">
              <IconButton
                size="small"
                aria-label={`Delete ${item.title}`}
                onClick={() => onDelete(item)}
              >
                <DeleteOutlineRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        </article>
      ))}
    </div>
  );
}
