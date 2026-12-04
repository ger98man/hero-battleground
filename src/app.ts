import express, { type ErrorRequestHandler } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sessionMiddleware } from "./session.js";
import { authRouter } from "./routes/auth.js";
import { heroRouter } from "./routes/hero.js";
import { classesRouter } from "./routes/classes.js";
import { factionsRouter } from "./routes/factions.js";
import { battleRouter } from "./routes/battle.js";
import { challengesRouter } from "./routes/challenges.js";
import { playersRouter } from "./routes/players.js";
import { wikiRouter } from "./routes/wiki.js";
import { guildsRouter } from "./routes/guilds.js";
import { pool } from "./db/pool.js";

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");

export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // Render terminates TLS in front of the app
  app.use(express.json({ limit: "10kb" }));

  app.get("/healthz", async (_req, res) => {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  });

  app.use(sessionMiddleware);
  app.use("/api/auth", authRouter);
  app.use("/api/hero", heroRouter);
  app.use("/api/wiki", wikiRouter);
  app.use("/api/classes", classesRouter);
  app.use("/api/factions", factionsRouter);
  app.use("/api/battle", battleRouter);
  app.use("/api/challenges", challengesRouter);
  app.use("/api/guilds", guildsRouter);
  app.use("/api", playersRouter);

  /** While the hero is in a battle, the battle is the main screen. */
  const hasActiveBattle = async (userId: number) => {
    const { rowCount } = await pool.query(
      `SELECT 1 FROM battles b JOIN heroes h ON (h.id = b.hero_id OR h.id = b.opponent_hero_id)
        WHERE h.user_id = $1 AND b.status = 'active'`,
      [userId],
    );
    return Boolean(rowCount);
  };

  app.get("/", async (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    res.redirect((await hasActiveBattle(req.session.userId)) ? "/battle" : "/hero");
  });
  app.get("/login", (req, res) => {
    if (req.session.userId) return res.redirect("/hero");
    res.sendFile(path.join(publicDir, "login.html"));
  });
  app.get("/hero", async (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    if (await hasActiveBattle(req.session.userId)) return res.redirect("/battle");
    res.sendFile(path.join(publicDir, "hero.html"));
  });
  app.get("/battle", (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    res.sendFile(path.join(publicDir, "battle.html"));
  });
  app.get("/pvp", async (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    if (await hasActiveBattle(req.session.userId)) return res.redirect("/battle");
    res.sendFile(path.join(publicDir, "pvp.html"));
  });
  app.get("/army", async (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    if (await hasActiveBattle(req.session.userId)) return res.redirect("/battle");
    res.sendFile(path.join(publicDir, "army.html"));
  });
  app.get("/guilds", async (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    if (await hasActiveBattle(req.session.userId)) return res.redirect("/battle");
    res.sendFile(path.join(publicDir, "guilds.html"));
  });
  // Battle history, replays of finished battles, live battles and the spectator screen
  // (the hero's own battle comes first while one is on).
  for (const [route, file] of [["/history", "history.html"], ["/replay", "replay.html"], ["/live", "live.html"], ["/watch", "watch.html"]]) {
    app.get(route, async (req, res) => {
      if (!req.session.userId) return res.redirect("/login");
      if (await hasActiveBattle(req.session.userId)) return res.redirect("/battle");
      res.sendFile(path.join(publicDir, file));
    });
  }
  app.get("/heroes/:name", (req, res) => {
    if (!req.session.userId) return res.redirect("/login");
    res.sendFile(path.join(publicDir, "profile.html"));
  });
  // Game docs and changelog, open to everyone (no login needed).
  app.get(["/wiki", "/wiki/:slug"], (_req, res) => res.sendFile(path.join(publicDir, "wiki.html")));
  // UI kit: every shared control in every state, for design review (no login needed).
  app.get("/ui-kit", (_req, res) => res.sendFile(path.join(publicDir, "ui-kit.html")));
  app.use(express.static(publicDir, { index: false }));

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  };
  app.use(onError);
  return app;
}
