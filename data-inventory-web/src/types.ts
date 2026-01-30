export type LatestRun = {
  run_id: string;
  hostname: string;
  domain_name?: string | null;
  bios_serial?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  logged_user?: string | null;
  os_caption?: string | null;
  os_version?: string | null;
  os_build?: string | null;
  os_last_boot?: string | null;
  os_arch?: string | null;
  cpu_name?: string | null;

  // ✅ pode vir BIGINT como string pelo driver do SQL
  ram_bytes?: number | string | null;

  agent_version?: string | null;
  collected_at: string;
};

export type RunDetail = LatestRun;

export type DiskRow = {
  run_id: string;
  device_id: string;

  // ✅ BIGINT também pode vir string
  size_bytes?: number | string | null;
  free_bytes?: number | string | null;

  file_system?: string | null;
};

export type NetRow = {
  run_id: string;
  description?: string | null;
  mac_address?: string | null;

  // às vezes vem string pronta / às vezes JSON string
  ip_address?: string | null;
  gateway?: string | null;
};

export type SoftwareRow = {
  run_id: string;
  display_name?: string | null;
  display_version?: string | null;
  publisher?: string | null;
  install_date?: string | null;
};

export type DriverRow = {
  run_id: string;
  device_name?: string | null;
  driver_version?: string | null;
  provider_name?: string | null;
  driver_date?: string | null;
  inf_name?: string | null;
};

export type PeripheralRow = {
  run_id: string;
  class?: string | null;
  friendly_name?: string | null;
  manufacturer?: string | null;
  instance_id?: string | null;
  status?: string | null;
};
