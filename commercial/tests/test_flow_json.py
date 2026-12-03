"""Local structural checks of the Flow JSON files against rules quoted from Meta's Flow JSON reference (read
2026-12-03). This is NOT Meta's validator: the Flow Builder must still accept each file (docs/META_SETUP.md)."""
import json
import re
from pathlib import Path

import pytest

FLOWS = Path(__file__).parent.parent / "flow"
FILES = ["booking_flow.json", "reschedule_flow.json", "manage_flow.json"]
# What the endpoint can answer from each screen (app/services/flow.py). Each must be the same screen or a forward
# edge: Meta reports "next screen which is not matching the routing model" as a client error.
TRANSITIONS = {
    "booking_flow.json": {"NECESIDAD": {"NECESIDAD", "FECHA"}, "FECHA": {"FECHA", "HORA"}, "HORA": {"RESUMEN"},
                          "RESUMEN": {"RESUMEN", "SUCCESS"}},
    "reschedule_flow.json": {"INIT": {"FECHA"}, "FECHA": {"FECHA", "HORA"}, "HORA": {"RESUMEN"},
                             "RESUMEN": {"RESUMEN", "SUCCESS"}},
    "manage_flow.json": {"INIT": {"GESTION"}, "GESTION": {"GESTION", "FECHA", "CONFIRMAR"},
                         "FECHA": {"FECHA", "HORA"}, "HORA": {"CONFIRMAR"}, "CONFIRMAR": {"CONFIRMAR", "SUCCESS"}},
}


def components(node):
    if isinstance(node, dict):
        if "type" in node and node["type"] != "SingleColumnLayout":
            yield node
        for v in node.values():
            yield from components(v)
    elif isinstance(node, list):
        for v in node:
            yield from components(v)


@pytest.mark.parametrize("name", FILES)
def test_flow_structure(name):
    flow = json.loads((FLOWS / name).read_text())
    screens = {s["id"]: s for s in flow["screens"]}
    routes = flow["routing_model"]
    assert "SUCCESS" not in screens                       # "SUCCESS is a reserved name"
    assert set(routes) == set(screens)
    inbound = {t for targets in routes.values() for t in targets}
    entries = set(screens) - inbound
    assert len(entries) == 1                              # "an entry screen … has no inbound edge"
    terminals = {sid for sid, s in screens.items() if s.get("terminal")}
    assert terminals and all(routes[t] == [] for t in terminals)

    def ends(sid, seen=()):                               # "All routes must end at the terminal screen"
        assert sid not in seen, "cycle"
        return sid in terminals if not routes[sid] else all(ends(t, (*seen, sid)) for t in routes[sid])
    assert all(ends(sid) for sid in screens)

    for sid, s in screens.items():
        comps = list(components(s["layout"]))
        assert len(comps) <= 50                           # "maximum number of components per screen is 50"
        footers = [c for c in comps if c["type"] == "Footer"]
        assert len(footers) == 1                          # terminal: "mandatory to have a Footer"
        action = footers[0]["on-click-action"]["name"]
        assert not (s.get("terminal") and action == "navigate")
        if action == "navigate":
            assert footers[0]["on-click-action"]["next"]["name"] in routes[sid]
        declared = set(s.get("data", {}))
        used = set(re.findall(r"\$\{data\.(\w+)\}", json.dumps(s["layout"])))
        assert used <= declared, (sid, used - declared)   # every ${data.x} is declared with an __example__
        assert all("__example__" in v for v in s.get("data", {}).values())
        names = {c.get("name") for c in comps if c.get("name")}
        forms = set(re.findall(r"\$\{form\.(\w+)\}", json.dumps(s["layout"])))
        assert forms <= names, (sid, forms - names)

    for src, targets in TRANSITIONS[name].items():
        for t in targets - {"SUCCESS"}:
            assert t == src or (src == "INIT" and t in entries) or t in routes[src], (src, t)
        if "SUCCESS" in targets:
            assert src in terminals
