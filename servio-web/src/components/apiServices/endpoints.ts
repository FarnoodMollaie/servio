export const endpoints = {
  login: "/auth/login",
  logout: "/auth/logout",
  userProfile: "/auth/me",
  users: "/users",
  createUser: "/auth/register",
  menu: "/menu",
  menuItem: (id: string) => "/menu/" + encodeURIComponent(id),
  orders: "/orders",
  order: (id: string) => "/orders/" + encodeURIComponent(id),
};
