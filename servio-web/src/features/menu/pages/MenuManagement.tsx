import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@mui/material";
import {
  AddRounded,
  OpenInNewRounded,
  RestaurantMenuRounded,
} from "@mui/icons-material";
import { route } from "../../../components/routes/route";
import PanelPageHeader from "../../../shared/ui/panelPageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "../../../shared/ui/feedback";
import { useGetMenuList } from "../api/useGetMenuList";
import { useMenuDialogs } from "../components/useMenuDialogs";
import MenuFilters from "../components/MenuFilters";
import MenuList from "../components/MenuList";
import { filterMenu } from "../utils/filterMenu";
export default function MenuManagement() {
  const menu = useGetMenuList();
  const actions = useMenuDialogs();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  if (menu.isPending) return <PageSkeleton />;
  if (menu.isError)
    return <ErrorState error={menu.error} retry={() => void menu.refetch()} />;
  const filtered = filterMenu(menu.data, search, sort);
  return (
    <>
      <PanelPageHeader
        eyebrow="GOOD THINGS ON THE MENU"
        title="Menu management"
        subtitle="Your dishes, ready to be discovered."
      >
        <Button
          variant="outlined"
          component={Link}
          to={route.homePath}
          startIcon={<OpenInNewRounded />}
        >
          Public menu
        </Button>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={actions.onAdd}
        >
          Add menu item
        </Button>
      </PanelPageHeader>
      <div className="menu-summary-banner">
        <div className="menu-banner-icon">
          <RestaurantMenuRounded />
        </div>
        <div>
          <strong>
            {menu.data.length} {menu.data.length === 1 ? "item" : "items"} on
            your menu
          </strong>
          <p>
            A fresh view of everything you serve. Updates are shared with your
            guests.
          </p>
        </div>
        <span className="menu-published-label">Public menu</span>
      </div>
      <section className="panel menu-panel">
        <MenuFilters
          search={search}
          sort={sort}
          count={filtered.length}
          onSearch={setSearch}
          onSort={setSort}
        />
        {filtered.length ? (
          <MenuList
            items={filtered}
            onEdit={actions.onEdit}
            onDelete={actions.onDelete}
          />
        ) : (
          <EmptyState
            title={
              search ? "No dishes found" : "Make room for something delicious"
            }
            description={
              search
                ? "Try searching for a different item."
                : "Add your first item to bring your public menu to life."
            }
            action={
              <Button
                variant="contained"
                startIcon={<AddRounded />}
                onClick={actions.onAdd}
              >
                Add menu item
              </Button>
            }
          />
        )}
      </section>
      {actions.dialogs}
      {actions.notification}
    </>
  );
}
