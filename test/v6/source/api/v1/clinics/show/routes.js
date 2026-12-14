import { Hono } from "hono";
import allHandler from "./all.js";
import countHandler from "./count.js";

export default function showRoutes(input) {
  const routes = new Hono();
  routes.get("/", allHandler(input));
  routes.get("/count", countHandler(input));
  return routes;
}
