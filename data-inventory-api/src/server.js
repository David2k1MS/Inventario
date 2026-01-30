import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { poolPromise, sql } from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", async (req, res) => {
  try {
    const pool = await poolPromise;
    const r = await pool.request().query("SELECT 1 AS ok");
    res.json({ ok: true, db: r.recordset?.[0]?.ok === 1 });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e.message ?? e) });
  }
});

/**
 * GET /api/latest?search=
 * Lista a última coleta por hostname (dedup por hostname)
 */
app.get("/api/latest", async (req, res) => {
  const search = (req.query.search ?? "").toString().trim();

  try {
    const pool = await poolPromise;

    // dedup por hostname -> pega o mais recente por máquina
    const q = `
      WITH ranked AS (
        SELECT
          run_id,
          collected_at,
          agent_version,
          hostname,
          domain_name,
          bios_serial,
          manufacturer,
          model,
          logged_user,
          os_caption,
          os_version,
          os_build,
          os_last_boot,
          os_arch,
          cpu_name,
          ram_bytes,
          ROW_NUMBER() OVER (PARTITION BY hostname ORDER BY collected_at DESC) AS rn
        FROM dbo.inventory_runs
        WHERE (@search = '' OR
          hostname LIKE '%' + @search + '%' OR
          logged_user LIKE '%' + @search + '%' OR
          os_caption LIKE '%' + @search + '%' OR
          cpu_name LIKE '%' + @search + '%' OR
          domain_name LIKE '%' + @search + '%'
        )
      )
      SELECT TOP (200)
        run_id,
        collected_at,
        agent_version,
        hostname,
        domain_name,
        bios_serial,
        manufacturer,
        model,
        logged_user,
        os_caption,
        os_version,
        os_build,
        os_last_boot,
        os_arch,
        cpu_name,
        ram_bytes
      FROM ranked
      WHERE rn = 1
      ORDER BY collected_at DESC;
    `;

    const r = await pool.request().input("search", sql.NVarChar, search).query(q);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

/**
 * GET /api/runs/:id -> cabeçalho da run
 */
app.get("/api/runs/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT TOP (1)
          run_id,
          collected_at,
          agent_version,
          hostname,
          domain_name,
          bios_serial,
          manufacturer,
          model,
          logged_user,
          os_caption,
          os_version,
          os_build,
          os_last_boot,
          os_arch,
          cpu_name,
          ram_bytes
        FROM dbo.inventory_runs
        WHERE run_id = @id;
      `);

    if (!r.recordset.length) return res.status(404).json({ error: "Run não encontrada" });
    res.json(r.recordset[0]);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.get("/api/runs/:id/disks", async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT run_id, device_id, size_bytes, free_bytes, file_system
        FROM dbo.inventory_disks
        WHERE run_id = @id
        ORDER BY device_id;
      `);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.get("/api/runs/:id/network", async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT run_id, description, mac_address, ip_address, gateway
        FROM dbo.inventory_network
        WHERE run_id = @id
        ORDER BY description;
      `);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.get("/api/runs/:id/software", async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT run_id, display_name, display_version, publisher, install_date
        FROM dbo.inventory_software
        WHERE run_id = @id
        ORDER BY display_name;
      `);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.get("/api/runs/:id/drivers", async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT run_id, device_name, driver_version, provider_name, driver_date, inf_name
        FROM dbo.inventory_drivers
        WHERE run_id = @id
        ORDER BY device_name;
      `);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.get("/api/runs/:id/peripherals", async (req, res) => {
  const id = req.params.id;
  try {
    const pool = await poolPromise;
    const r = await pool
      .request()
      .input("id", sql.UniqueIdentifier, id)
      .query(`
        SELECT run_id, class, friendly_name, manufacturer, instance_id, status
        FROM dbo.inventory_peripherals
        WHERE run_id = @id
        ORDER BY class, friendly_name;
      `);
    res.json(r.recordset);
  } catch (e) {
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

// fallback
app.use((req, res) => res.status(404).json({ error: "Rota não encontrada" }));

const port = Number(process.env.PORT || 3001);
app.listen(port, "0.0.0.0", () => {
  console.log(`API ON:`);
  console.log(`Local:   http://localhost:${port}/api/health`);
  console.log(`Network: http://SEU-IP:${port}/api/health`);
});

