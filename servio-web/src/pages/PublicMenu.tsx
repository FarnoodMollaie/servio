import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  InputAdornment,
  MenuItem,
  Skeleton,
  TextField,
} from "@mui/material";
import {
  RestaurantMenuRounded,
  SearchRounded,
  SpaOutlined,
} from "@mui/icons-material";
import { useMenu } from "../lib/api";
import { money } from "../lib/format";
import { Brand, EmptyState, ErrorState } from "../components/Common";

export default function PublicMenu() {
  const menu = useMenu();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const filtered = [...(menu.data ?? [])]
    .filter((item) => item.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "price-desc"
          ? b.price - a.price
          : a.title.localeCompare(b.title),
    );
  return (
    <div className="public-page">
      <header className="public-header">
        <Link to="/" className="brand-link" aria-label="Servio menu home">
          <Brand />
        </Link>
        <nav aria-label="Public navigation">
          <a href="#our-menu" className="public-nav-active">
            Our menu
          </a>
          <Button variant="outlined" component={Link} to="/login">
            Team sign in
          </Button>
        </nav>
      </header>
      <main id="main-content">
        <section className="menu-hero">
          <div className="menu-hero-copy">
            <span className="public-eyebrow">
              <span />
              FRESH FROM OUR KITCHEN
            </span>
            <h1>
              Good food.
              <br />
              <span>Good company.</span>
            </h1>
            <p>
              Something for every appetite.
              <br />
              Find your next favorite on our menu.
            </p>
            <Button
              variant="contained"
              size="large"
              href="#our-menu"
              startIcon={<RestaurantMenuRounded />}
            >
              Explore the menu
            </Button>
            <div className="hero-note">
              <SpaOutlined fontSize="small" />
              <span>Thoughtfully prepared. Happily shared.</span>
            </div>
          </div>
          <div className="menu-hero-art" aria-hidden="true">
            <div className="art-orbit orbit-outer" />
            <div className="art-orbit orbit-inner" />
            <span className="art-small-leaf leaf-one" />
            <span className="art-small-leaf leaf-two" />
            <div className="art-plate">
              <div className="art-bowl">
                <span className="food-leaf food-leaf-a" />
                <span className="food-leaf food-leaf-b" />
                <span className="food-leaf food-leaf-c" />
                <span className="food-leaf food-leaf-d" />
                <span className="food-leaf food-leaf-e" />
                <span className="food-leaf food-leaf-f" />
                <span className="food-leaf food-leaf-g" />
                <span className="food-leaf food-leaf-h" />
                <span className="food-tomato tomato-one" />
                <span className="food-tomato tomato-two" />
                <span className="food-tomato tomato-three" />
                <span className="food-cheese cheese-one" />
                <span className="food-cheese cheese-two" />
                <span className="food-cheese cheese-three" />
                <span className="food-seed seed-one" />
                <span className="food-seed seed-two" />
              </div>
            </div>
            <div className="art-label">
              <span className="art-label-icon">
                <RestaurantMenuRounded />
              </span>
              <div>
                <strong>Made with care</strong>
                <span>Served with a smile</span>
              </div>
            </div>
            <span className="art-spark spark-one">✳</span>
            <span className="art-spark spark-two">✳</span>
          </div>
        </section>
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
          <div className="public-menu-tools">
            <TextField
              className="public-search"
              placeholder="What are you craving?"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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
              onChange={(event) => setSort(event.target.value)}
              slotProps={{
                select: { inputProps: { "aria-label": "Sort dishes" } },
              }}
            >
              <MenuItem value="name">Name: A to Z</MenuItem>
              <MenuItem value="price">Price: low to high</MenuItem>
              <MenuItem value="price-desc">Price: high to low</MenuItem>
            </TextField>
          </div>
          {menu.isPending ? (
            <div className="public-dishes">
              {[1, 2, 3, 4, 5, 6].map((key) => (
                <Skeleton key={key} variant="rounded" height={105} />
              ))}
            </div>
          ) : menu.isError ? (
            <ErrorState error={menu.error} retry={() => void menu.refetch()} />
          ) : filtered.length ? (
            <div className="public-dishes">
              {filtered.map((item, index) => (
                <article className="public-dish" key={item._id}>
                  <span className={`public-dish-icon dish-color-${index % 4}`}>
                    <RestaurantMenuRounded />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3>{item.title}</h3>
                    <span>From our kitchen to your table</span>
                  </div>
                  <strong>{money(item.price)}</strong>
                </article>
              ))}
            </div>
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
      <footer className="public-footer">
        <Brand />
        <p>Good food brings people together.</p>
        <Link to="/login">Restaurant workspace</Link>
      </footer>
    </div>
  );
}
