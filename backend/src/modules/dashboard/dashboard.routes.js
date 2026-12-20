import express from "express";
import  * as controller  from "./dashboard.controller.js";
import attachOrg from "../../middleware/org.middleware.js";
import protect from "../../middleware/auth.middleware.js";
import { allowRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// allowRoles also checks that the user is a member of the org in x-org-id.
// Without it, any logged-in user could read another organization's dashboard.
router.get("/", protect, attachOrg, allowRoles("OWNER", "ADMIN", "ANALYST", "VIEWER"), controller.dashboardController);

export default router;