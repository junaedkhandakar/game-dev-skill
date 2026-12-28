# Materials, Skies, and Models (CC0)

## Sourcing Strategy

1. **With internet and Node**: `cd` to the game folder and run:
   ```bash
   node kit/get.mjs tex:asphalt_02 sky:belfast_sunset_puresky model:wheelchair_01
   ```
   Downloads CC0 scans from Poly Haven and packs them into `assets.js`.
   - **Budget**: 6 to 9 surfaces, 1 sky, up to 10 models, `assets.js` under 60 MB.
   - To check names not listed below, query `https://api.polyhaven.com/assets?t=textures` (or `hdris`, `models`) with a custom `User-Agent`.
   - [ambientCG](https://ambientcg.com) is a secondary CC0 source if Poly Haven lacks a surface.
2. **No download possible (sandboxed)**: Leave the code unchanged; `surface()` and `sky()` stream directly from Poly Haven at runtime (tell the user internet is required). Since `model()` requires `get.mjs`, sculpt objects with `sculpt()` instead (upgrades 51–60).
3. **Offline / nothing reachable**: Generate procedural 1024px canvas textures in code (three octaves of noise, height-to-normal map, roughness from height) and bind as `map`, `normalMap`, `roughnessMap` at the same world scale.

---

## Surfaces (`tex:<slug>`, real width in metres for `{ metres }`)

- **Road**: `asphalt_02` (3), `asphalt_04` (4), `road_damaged` (2.2), `gravel_road` (2)
- **Concrete**: `concrete_floor_worn_001` (3), `concrete_wall_008` (2.7)
- **Indoor floor**: `old_linoleum_flooring_01` (2), `dirty_tiles` (2.3), `worn_tile_floor` (2), `wood_floor_worn` (2)
- **Indoor wall**: `peeling_painted_wall` (1.8), `painted_plaster_wall` (2), `damaged_plaster` (1.9), `square_tiled_wall` (2)
- **Ceiling**: `ceiling_interior` (2)
- **Grass**: `leafy_grass` (2), `withered_grass` (2), `grass_ground` (2.5), `sparse_grass` (2)
- **Earth**: `farm_soil` (2), `brown_mud_leaves_01` (1.3), `mud_forest` (3), `forest_ground_04` (2)
- **Rock**: `rock_face_03` (4), `cliff_side` (4), `seaside_rock` (2), `rocky_terrain_02` (4)
- **Sand**: `coast_sand_01` (3), `sand_01` (2)
- **Snow**: `snow_02` (2)
- **Metal**: `rusty_metal_02` (1), `green_metal_rust` (1), `corrugated_iron` (1.1), `metal_plate` (1)
- **Wood**: `weathered_planks` (2), `dark_wooden_planks` (2), `bark_brown_02` (1), `pine_bark` (2)
- **Stone**: `castle_brick_07` (2), `brick_wall_006` (2), `red_brick_03` (2), `cobblestone_floor_08` (2), `marble_01` (2), `roof_slates_02` (2)
- **Cloth**: `denim_fabric` (0.3), `cotton_jersey` (0.3), `rough_linen` (0.3)

## Skies (`sky:<slug>`, sun elevation in degrees)

- **Low evening sun**: `belfast_sunset_puresky` (2°), `kloppenheim_06_puresky` (5°), `industrial_sunset_puresky` (4°), `table_mountain_2_puresky` (7°), `wasteland_clouds_puresky` (8°)
- **Soft dusk**: `qwantani_dusk_2_puresky` (10°), `evening_road_01_puresky` (9°)
- **Day**: `kloofendal_48d_partly_cloudy_puresky` (48°), `kloofendal_43d_clear_puresky` (43°)
- **Grey / overcast**: `kloofendal_overcast_puresky`, `overcast_soil_puresky`, `mud_road_puresky`
- **Mist**: `kloofendal_misty_morning_puresky`
- **Night / moon**: `kloppenheim_02_puresky`, `rogland_clear_night`, `qwantani_moon_noon_puresky`

## Models Under 4 MB (`model:<slug>`)

- **Outdoors**: `boulder_01`, `rock_07`, `namaqualand_boulder_02`, `stone_01`, `rock_moss_set_01`, `rock_face_01`, `namaqualand_cliff_01`, `tree_stump_01`, `dead_tree_trunk`, `dry_branches_medium_01`
- **Plants**: `grass_medium_01`, `grass_medium_02`, `grass_bermuda_01`, `shrub_02`, `shrub_03`, `shrub_04`, `weed_plant_02`
- **Road**: `concrete_road_barrier`, `street_lamp_01`, `modular_chainlink_fence`, `old_tyre`, `fire_hydrant`, `lateral_sea_marker`, `covered_car`, `water_manhole_cover`
- **Yard**: `metal_jerrycan`, `plastic_jerrycan`, `Barrel_01`, `barrel_03`, `wooden_crate_01`, `propane_tank`, `metal_trash_can`, `trashbag`, `cardboard_box_01`, `portable_generator`, `exterior_aircon_unit`, `rollershutter_door`, `security_light`, `utility_box_01`, `wooden_ladder`
- **Indoors**: `wheelchair_01`, `old_bed_frame`, `medical_box`, `mounted_fluorescent_lights`, `steel_frame_shelves_01`, `metal_stool_01`, `metal_office_desk`, `drawer_cabinet`, `worn_metal_rack`, `WetFloorSign_01`, `modular_industrial_pipes_01`, `fire_alarm`, `vintage_crutches_01`

Large models need a triangle cap:
- `model:coast_rocks_01:20000`
- `model:coastal_cliff_01:30000`
- `model:modular_electricity_poles:15000`

**Never fetch**: `fir_tree_01`, `pine_tree_01`, `jacaranda_tree` (200 to 900 MB each); use upgrade `26` for trees.
