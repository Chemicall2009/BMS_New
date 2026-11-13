    async def _run_preflight(lane_id: int) -> Dict[str, Any]:
        """Pered startom NOVOJ igry: polnyj CYCLE -> zhdem zavershenie -> proverka 10 kegel'.

        Garantii:
          1. Tol'ko novaya igra (frame=1, ball=1) - inache skip.
          2. Vsegda polnyj CYCLE (ne HALF) - garantirovanno sbrosit 2nd ball.
          3. Zhdem polnogo cikla pensettera (~5s) pered snimkom.
          4. Esli kamer nedostupna - vsyo rawno delaem CYCLE (safety).
          5. Esli posle CYCLE ne 10 kegel' - povtornyj CYCLE odin raz.
          6. Sbrasyvaem pinsetter_2nd=False posle uspeshnogo CYCLE.
        """
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return {"ok": False, "error": "lane not found"}
        if lane.get("status") != "busy" or int(lane.get("current_frame", 1) or 1) != 1 or int(lane.get("ball_in_frame", 1) or 1) != 1:
            return {"ok": True, "skipped": True, "reason": "not_new_game",
                    "frame": lane.get("current_frame"), "ball": lane.get("ball_in_frame")}
        gs = settings_mgr.get().get("gameSettings") or {}
        if not bool(gs.get("rakeControlEnabled", True)):
            return {"ok": True, "skipped": True, "reason": "rake_control_off"}
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            return {"ok": False, "error": "fbox not found"}

        pulse_cycle = pulse_ms(settings_mgr, "cycle")
        full_cycle_s = float(gs.get("preflightCycleWaitSec", 5.0) or 5.0)
        was_2nd = bool(lane.get("pinsetter_2nd"))

        lane["preflight"] = {"running": True, "started_at": time.time(), "was_2nd": was_2nd}
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})

        try:
            logger.info("Lane %d: preflight CYCLE (was_2nd=%s)", lane_id, was_2nd)
            udp_sender.cycle(ip, pulse_cycle)
            await asyncio.sleep(full_cycle_s)

            standing = None
            if camera_client is not None:
                try:
                    standing = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=6.0)
                except Exception as e:
                    logger.warning("preflight lane %d camera error: %s", lane_id, e)

            all_stand = bool(standing is not None and sorted(set(int(x) for x in standing)) == list(range(1, 11)))

            if standing is None:
                action = "cycle_only_camera_unavailable"
                logger.warning("Lane %d: preflight camera unavailable - trusting CYCLE result", lane_id)
            elif all_stand:
                action = "all_standing"
                logger.info("Lane %d: preflight all 10 pins standing", lane_id)
            else:
                logger.warning("Lane %d: preflight %d pins after cycle, retrying CYCLE", lane_id, len(standing))
                udp_sender.cycle(ip, pulse_cycle)
                await asyncio.sleep(full_cycle_s)
                action = "retry_cycle_%d_pins" % len(standing)
                try:
                    if camera_client is not None:
                        standing2 = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=6.0)
                        if standing2:
                            standing = standing2
                            all_stand = sorted(set(int(x) for x in standing2)) == list(range(1, 11))
                except Exception:
                    pass

            lane["pinsetter_2nd"] = False
            lane["preflight"] = {
                "running": False,
                "all_standing": all_stand,
                "standing": standing,
                "action": action,
                "was_2nd": was_2nd,
                "at": time.time(),
            }
            logger.info("Lane %d: preflight done - standing=%s was_2nd=%s action=%s",
                        lane_id, standing, was_2nd, action)
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
            return {"ok": True, "all_standing": all_stand, "standing": standing,
                    "action": action, "was_2nd": was_2nd}
        except Exception as e:
            lane["preflight"] = {"running": False, "error": str(e), "at": time.time()}
            logger.warning("Lane %d: preflight failed: %s", lane_id, e)
            return {"ok": False, "error": str(e)}