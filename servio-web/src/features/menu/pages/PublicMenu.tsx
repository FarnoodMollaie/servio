import { useState } from "react";
import { Button, Skeleton } from "@mui/material";
import { SpaOutlined } from "@mui/icons-material";
import { useGetMenuList } from "../api/useGetMenuList";
import { filterMenu } from "../utils/filterMenu";
import { EmptyState, ErrorState } from "../../../shared/ui/feedback";
import PublicMenuHeader from "../components/PublicMenuHeader";
import PublicMenuFooter from "../components/PublicMenuFooter";
import MenuHero from "../components/MenuHero";
import PublicMenuFilters from "../components/PublicMenuFilters";
import PublicMenuList from "../components/PublicMenuList";
export default function PublicMenu() {
  const menu = useGetMenuList();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const filtered = filterMenu(menu.data ?? [], search, sort);
  return (
    <div className="public-page">
      <PublicMenuHeader />
      <main id="main-content">
        <MenuHero />
        <section id="our-menu" className="public-menu-section">
          <div className="public-menu-heading">
            <div>
              <span className="section-eyebrow">PULL UP A CHAIR</span>
              <h2>A little of what you love.</h2>
              <p>Explore what’s on the menu.</p>
            </div>
            <span className="public-item-count">
              {menu.data
                ? `${menu.data.length} dishes to discover`
                : "Fresh from our kitchen"}
            </span>
          </div>
          <PublicMenuFilters
            search={search}
            sort={sort}
            onSearch={setSearch}
            onSort={setSort}
          />
          {menu.isPending ? (
            <div className="public-dishes">
              {[1, 2, 3, 4, 5, 6].map((key) => (
                <Skeleton key={key} variant="rounded" height={105} />
              ))}
            </div>
          ) : menu.isError ? (
            <ErrorState error={menu.error} retry={() => void menu.refetch()} />
          ) : filtered.length ? (
            <PublicMenuList items={filtered} />
          ) : (
            <EmptyState
              title={
                search
                  ? "Nothing on the menu by that name"
                  : "Something good is coming"
              }
              description={
                search
                  ? "Try another search to find your next favorite."
                  : "We’re putting the finishing touches on our menu. Please check back soon."
              }
              action={
                search ? (
                  <Button onClick={() => setSearch("")}>Clear search</Button>
                ) : undefined
              }
            />
          )}
          <div className="menu-dietary-note">
            <SpaOutlined />
            <p>
              Questions about ingredients or dietary needs?
              <br />
              <strong>
                Our team is happy to help. Please ask before ordering.
              </strong>
            </p>
          </div>
        </section>
      </main>
      <PublicMenuFooter />
    </div>
  );
}
