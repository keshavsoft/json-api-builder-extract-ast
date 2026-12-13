import { Hono } from "hono";
import listHandler from "./handlers/list.js";
import createHandler from "./handlers/create.js";

export default function (input) {
  const routes = new Hono();
  routes.get("/", listHandler(input));
  routes.post("/", createHandler(input));
  return routes;
}
