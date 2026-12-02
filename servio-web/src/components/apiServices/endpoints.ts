export const endpoints = {
  login: "/auth/login",
  logout: "/auth/logout",
  session: "/session",
  menu: "/menu",
  menuItem: (id: string) => "/menu/" + encodeURIComponent(id),
  orders: "/orders",
  order: (id: string) => "/orders/" + encodeURIComponent(id),
};
