import { RestaurantRounded } from "@mui/icons-material";
export default function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`brand ${light ? "brand-light" : ""}`}>
      <span className="brand-icon">
        <RestaurantRounded fontSize="small" />
      </span>
      servio<span className="brand-dot">.</span>
    </span>
  );
}
