/** Static configuration shared by the whole system. */
export const SYSTEM_ID = "battletech-unofficial";

export const BT = {
  /** Location codes to localization keys. */
  locations: {
    hd: "BT.Location.hd", ct: "BT.Location.ct", lt: "BT.Location.lt", rt: "BT.Location.rt",
    la: "BT.Location.la", ra: "BT.Location.ra", ll: "BT.Location.ll", rl: "BT.Location.rl",
    cl: "BT.Location.cl", fll: "BT.Location.fll", frl: "BT.Location.frl",
    rll: "BT.Location.rll", rrl: "BT.Location.rrl"
  },
  /** Locations that have rear armor. */
  rearArmorLocations: ["ct", "lt", "rt"],
  configs: {
    biped: "BT.Config.biped", quad: "BT.Config.quad", tripod: "BT.Config.tripod",
    lam: "BT.Config.lam", quadvee: "BT.Config.quadvee"
  },
  slotKinds: ["empty", "system", "weapon", "ammo", "equipment", "heatSink", "jumpJet", "filler"],
  heatSinkTypes: {
    single: "BT.HeatSink.single", double: "BT.HeatSink.double", clanDouble: "BT.HeatSink.clanDouble",
    laser: "BT.HeatSink.laser", compact: "BT.HeatSink.compact"
  },
  damageTypes: ["direct", "cluster", "variable", "special", "artillery"]
};
