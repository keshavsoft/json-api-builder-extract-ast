import { Hono } from "hono";
import toFixedPageHandler from "./to-fixed-page.js";
import backToRefererHandler from "./back-to-referer.js";
import backWithIdHandler from "./back-with-id.js";
import toCreatedItemHandler from "./to-created-item.js";
import toListHandler from "./to-list.js";
import toShowHandler from "./to-show.js";
import withValidationHandler from "./with-validation.js";

export default function saveRedirectRoutes(input) {
  const routes = new Hono();
  routes.post("/to-fixed-page", toFixedPageHandler(input));
  routes.post("/back-to-referer", backToRefererHandler(input));
  routes.post("/back-with-id", backWithIdHandler(input));
  routes.post("/to-created-item", toCreatedItemHandler(input));
  routes.post("/to-list", toListHandler(input));
  routes.post("/to-show", toShowHandler(input));
  routes.post("/with-validation", withValidationHandler(input));
  return routes;
}
