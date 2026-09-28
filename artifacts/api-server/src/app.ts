import express, { type ErrorRequestHandler, type Express } from "express";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { sameOriginJsonWrites } from "./middlewares/security";

const app: Express = express();
// The API sits behind the workspace's shared reverse proxy.
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(express.json());
app.use(sameOriginJsonWrites);

app.use("/api", router);
const safeErrorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  req.log.error({ err: error }, "API request failed");
  res.status(500).json({ error: "Internal server error" });
};
app.use(safeErrorHandler);

export default app;
