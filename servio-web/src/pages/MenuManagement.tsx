import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem as SelectItem,
  TextField,
  Tooltip,
} from "@mui/material";
import {
  AddRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditOutlined,
  OpenInNewRounded,
  RestaurantMenuRounded,
  SearchRounded,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import { api, useMenu } from "../lib/api";
import { dateTime, money } from "../lib/format";
import { menuFormSchema } from "../lib/schemas";
import type { MenuItem } from "../lib/schemas";
import {
  ConfirmDelete,
  EmptyState,
  ErrorState,
  PageSkeleton,
  useToast,
} from "../components/Common";

function MenuEditor({
  item,
  onClose,
  onSaved,
}: {
  item: MenuItem | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (body: { title: string; price: number }) =>
      item ? api.patch(`/menu/${item._id}`, body) : api.post("/menu", body),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["menu"] });
      onSaved(item ? "Menu item updated." : "Menu item added.");
      onClose();
    },
  });
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = menuFormSchema.safeParse({
      title,
      price: price.trim() === "" ? NaN : Number(price),
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [
            issue.path[0],
            issue.path[0] === "price" && !price.trim()
              ? "Enter a price."
              : issue.message,
          ]),
        ),
      );
      return;
    }
    setErrors({});
    mutation.mutate(result.data);
  }
  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="menu-editor-title"
    >
      <form onSubmit={submit} noValidate>
        <DialogTitle id="menu-editor-title" className="dialog-heading">
          <div>
            <span className="section-eyebrow">A PLACE ON THE MENU</span>
            <h2>{item ? "Edit menu item" : "Add a menu item"}</h2>
          </div>
          <IconButton
            aria-label="Close menu editor"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <div className="flex flex-col gap-6 py-3">
            <TextField
              label="Item name"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title}
              required
              autoFocus
              fullWidth
            />
            <TextField
              label="Price"
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              error={Boolean(errors.price)}
              helperText={
                errors.price || "The price shown on your public menu."
              }
              required
              fullWidth
              slotProps={{ htmlInput: { min: 0, step: "any" } }}
            />
            <p className="m-0 text-sm leading-6 text-slate-500">
              Changes appear on the public menu. Existing orders keep their
              saved prices.
            </p>
            {mutation.isError ? <ErrorState error={mutation.error} /> : null}
          </div>
        </DialogContent>
        <DialogActions className="p-5">
          <Button onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? "Saving…"
              : item
                ? "Save changes"
                : "Add item"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
export default function MenuManagement() {
  const menu = useMenu();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [editor, setEditor] = useState<{ item: MenuItem | null } | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const client = useQueryClient();
  const { notify, toast } = useToast();
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/menu/${id}`),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["menu"] });
      setDeleting(null);
      notify("Menu item deleted.");
    },
  });
  if (menu.isPending) return <PageSkeleton />;
  if (menu.isError)
    return <ErrorState error={menu.error} retry={() => void menu.refetch()} />;
  const filtered = [...menu.data]
    .filter((item) => item.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sort === "price-asc"
        ? a.price - b.price
        : sort === "price-desc"
          ? b.price - a.price
          : a.title.localeCompare(b.title),
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="section-eyebrow">GOOD THINGS ON THE MENU</span>
          <h1>Menu management</h1>
          <p>Your dishes, ready to be discovered.</p>
        </div>
        <div className="page-actions">
          <Button
            variant="outlined"
            component={Link}
            to="/"
            startIcon={<OpenInNewRounded />}
          >
            Public menu
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setEditor({ item: null })}
          >
            Add menu item
          </Button>
        </div>
      </div>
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
        <div className="panel-toolbar">
          <TextField
            className="search-field"
            placeholder="Find a menu item…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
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
            <span className="result-count">{filtered.length} items</span>
            <TextField
              select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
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
        {filtered.length ? (
          <div className="menu-grid">
            {filtered.map((item, index) => (
              <article className="menu-item-card" key={item._id}>
                <div className={`dish-icon dish-color-${index % 4}`}>
                  <RestaurantMenuRounded />
                </div>
                <div className="menu-item-info">
                  <h2>{item.title}</h2>
                  <p>{money(item.price)}</p>
                  <span>
                    Updated {dateTime(item.updatedAt ?? item.createdAt)}
                  </span>
                </div>
                <div className="menu-item-actions">
                  <Tooltip title="Edit item">
                    <IconButton
                      size="small"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => setEditor({ item })}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete item">
                    <IconButton
                      size="small"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => {
                        remove.reset();
                        setDeleting(item);
                      }}
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
              </article>
            ))}
          </div>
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
                onClick={() => setEditor({ item: null })}
              >
                Add menu item
              </Button>
            }
          />
        )}
      </section>
      {editor ? (
        <MenuEditor
          item={editor.item}
          onClose={() => setEditor(null)}
          onSaved={notify}
        />
      ) : null}
      <ConfirmDelete
        open={Boolean(deleting)}
        title="Delete this menu item?"
        description={`“${deleting?.title ?? ""}” will be removed from the public menu. Existing orders will keep their saved items.`}
        pending={remove.isPending}
        error={remove.error}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting._id);
        }}
      />
      {toast}
    </>
  );
}
