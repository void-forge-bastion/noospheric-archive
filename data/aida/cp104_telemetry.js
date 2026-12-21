/* VERIFIED GCM TELEMETRY // RW-19377-R31-DR2 // CP104_AIDA_INIT_REPORT.json */
window.ARCHIVE_AIDA = {
  "checkpoint": "WEB-CP004",
  "sourceReport": "CP104_AIDA_INIT_REPORT.json",
  "phase": "R43_AIDA_PLANETARY_INITIALIZATION",
  "verdict": "PASS_CP104_AIDA_PLANETARY_INIT",
  "wallSeconds": 1451.44,
  "gcmBuild": {
    "engine": "LMDZ Generic GCM (trunk_r3423)",
    "binary": "gcm_64x48x30_phystd_b38x36_seq_cp101_patchAEFGH.e",
    "grid": "64 lon x 48 lat x 30 vertical levels (3,010 physics columns)",
    "corrk": "AIDA_H2HeN2CO2_H2Ovar (38 IR x 36 VI bands)",
    "integrity": "0 NaNs // 0 Infs // zero_neg_dyn: true // everything_is_cool: true"
  },
  "planetaryParams": {
    "radius_m": 16000000.0,
    "radius_km": 16000.0,
    "gravity_ms2": 15.5704119,
    "day_sec": 108000.0,
    "day_hours": 30.0,
    "year_days": 1426.0,
    "periastron_au": 2.98,
    "apoastron_au": 3.3,
    "eccentricity": 0.050955,
    "obliquity_deg": 8.0,
    "stellar_Tbb_K": 4500.0,
    "flux_1au_Wm2": 12569.619,
    "molar_mass_gmol": 10.8456054,
    "cpp_JkgK": 2631.02,
    "preff_Pa": 23713.737,
    "ocean_albedo": 0.07
  },
  "day1State": {
    "tsurf_mean_K": 300.049,
    "tsurf_min_K": 284.985,
    "tsurf_max_K": 307.601,
    "ps_mean_Pa": 23759.4,
    "ps_min_Pa": 23552.91,
    "ps_max_Pa": 23983.47,
    "total_atm_mass_kg": 4.90913e+18,
    "mass_rel_drift_pct": 0.1925,
    "toa_sw_dn_Wm2": 353.759,
    "toa_sw_abs_Wm2": 314.179,
    "toa_lw_out_Wm2": 260.133,
    "toa_net_Wm2": 54.046,
    "h2o_vap_max_kgkg": 0.2646,
    "h2o_ice_max_kgkg": 0.002552
  },
  "verificationPipeline": [
    {
      "stage": "R31-DV-SF (SF-v1)",
      "scope": "Analytical & Kernel Radiative Transfer Verification",
      "status": "PASS"
    },
    {
      "stage": "AIDA_OPACITY",
      "scope": "H2/He/N2/CO2 + H2Ovar 38x36 Correlated-k Tables",
      "status": "VERIFIED"
    },
    {
      "stage": "R43-NATIVE-BUILD",
      "scope": "LMDZ.COMMON trunk_r3423 Patch A-H Compilation",
      "status": "PASS"
    },
    {
      "stage": "CP104 (Day-1 GCM)",
      "scope": "Full 3D Planetary Initialization (1,451.44s wall)",
      "status": "PASS"
    }
  ]
};
