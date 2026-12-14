import { Hono } from "hono";
import createRoutes from "./create/routes.js";
import showRoutes from "./show/routes.js";

export default function (input) {
  const routes = new Hono();
  routes.route("/create", createRoutes(input));
  routes.route("/show", showRoutes(input));
  return routes;
}
