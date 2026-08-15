import { Router } from "express";
import sessionRoutes from "./session.routes.js";
import chatRoutes from "./chat.routes.js";
import industryRoutes from "./industry.routes.js";
import taxRoutes from "./tax.routes.js";
import advisorRoutes from "./advisor.routes.js";

const apiRouter = Router();

apiRouter.use(sessionRoutes);
apiRouter.use(chatRoutes);
apiRouter.use(industryRoutes);
apiRouter.use(taxRoutes);
apiRouter.use(advisorRoutes);

export default apiRouter;
