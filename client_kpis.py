"""Client KPIs & Hierarchy: per Account Group, the Success Metrics a KAM tracks month by month and the
client's contact hierarchy (L1 / L2 / L3, several people per level).

Who can do what: KAM edits the groups they own / hold an account in; Superuser edits every group;
Admin and Management are read-only. (Scoping of the visible groups is done by the caller.)"""
import core

UNITS = ("%", "number")                              # KPIs are numeric only (no free-text KPIs)
STATUSES = ("internal", "shared", "confirmed")      # Internal draft → Shared with client → Client confirmed
VIAS = ("Email", "Meeting", "MoM", "Call", "WhatsApp", "Other")
LEVELS = (1, 2, 3)


def ensure_tables(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS ck_metrics (
        metric_id INTEGER PRIMARY KEY, customer_group TEXT, name TEXT, unit TEXT, target REAL,
        higher_better INTEGER DEFAULT 1, created_by TEXT, created_at TEXT)""")
    conn.execute("""CREATE TABLE IF NOT EXISTS ck_values (
        metric_id INTEGER, month TEXT, value TEXT, updated_by TEXT, updated_at TEXT,
        PRIMARY KEY (metric_id, month))""")
    conn.execute("""CREATE TABLE IF NOT EXISTS ck_people (
        person_id INTEGER PRIMARY KEY, customer_group TEXT, level INTEGER, name TEXT, designation TEXT,
        email TEXT, phone TEXT, created_by TEXT, created_at TEXT)""")
    for col in ("status", "status_on", "status_by", "status_with", "status_via", "status_note", "shared_on"):
        try:
            conn.execute("ALTER TABLE ck_metrics ADD COLUMN %s TEXT" % col)
            conn.commit()
        except Exception:
            try: conn.rollback()
            except Exception: pass
    conn.execute("""CREATE TABLE IF NOT EXISTS ck_status_log (
        metric_id INTEGER, customer_group TEXT, metric TEXT, ts TEXT, actor TEXT, from_status TEXT, to_status TEXT,
        on_date TEXT, with_person TEXT, via TEXT, note TEXT)""")
    try:    # text KPIs no longer exist: every KPI is numeric (their target stays empty until the KAM sets one)
        conn.execute("UPDATE ck_metrics SET unit='number' WHERE unit='text'")
    except Exception:
        pass
    conn.execute("CREATE INDEX IF NOT EXISTS idx_ck_metrics_g ON ck_metrics(customer_group)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_ck_people_g ON ck_people(customer_group)")
    conn.commit()


def _s(v, n=200):
    return (str(v) if v is not None else "").strip()[:n]


def _next(conn, table, col):
    return int(conn.execute("SELECT COALESCE(MAX(%s),0)+1 AS n FROM %s" % (col, table)).fetchone()["n"])


def can_edit(user, group, visible_groups):
    """Superuser: any group. KAM (employee): only groups in their own scope. Everyone else: read-only."""
    role = user["role"]
    if role == "superuser":
        return True
    return role == "employee" and group in visible_groups


def snapshot(conn, groups):
    """Everything for the given groups (a set of names) — metrics, their monthly values, and the hierarchy."""
    ensure_tables(conn)
    metrics, values, people = {}, {}, {}
    for r in conn.execute("SELECT * FROM ck_metrics ORDER BY metric_id"):
        if r["customer_group"] in groups:
            metrics.setdefault(r["customer_group"], []).append(
                {"metric_id": r["metric_id"], "name": r["name"], "unit": r["unit"], "target": r["target"],
                 "higher_better": 1 if (r["higher_better"] is None or r["higher_better"]) else 0,
                 "status": (r["status"] if r["status"] in STATUSES else "internal"),
                 "shared_on": r["shared_on"], "status_on": r["status_on"], "status_by": r["status_by"],
                 "status_with": r["status_with"], "status_via": r["status_via"], "status_note": r["status_note"]})
    ids = {m["metric_id"] for ms in metrics.values() for m in ms}
    for r in conn.execute("SELECT metric_id, month, value, updated_by, updated_at FROM ck_values"):
        if r["metric_id"] in ids:
            values.setdefault(str(r["metric_id"]), {})[r["month"]] = {"v": r["value"], "by": r["updated_by"], "at": r["updated_at"]}
    for r in conn.execute("SELECT * FROM ck_people ORDER BY level, person_id"):
        if r["customer_group"] in groups:
            people.setdefault(r["customer_group"], []).append(
                {"person_id": r["person_id"], "level": r["level"], "name": r["name"], "designation": r["designation"],
                 "email": r["email"], "phone": r["phone"]})
    return {"metrics": metrics, "values": values, "people": people}


def _metric(conn, mid):
    return conn.execute("SELECT * FROM ck_metrics WHERE metric_id=?", (mid,)).fetchone()


def _person(conn, pid):
    return conn.execute("SELECT * FROM ck_people WHERE person_id=?", (pid,)).fetchone()


def _num(v):
    try:
        return float(str(v).replace(",", "").replace("%", "").strip())
    except Exception:
        return None


def metric_add(conn, user, group, b):
    ensure_tables(conn)
    name = _s(b.get("name"), 120)
    if not name:
        return {"ok": False, "error": "Give the success metric a name."}
    if b.get("unit") == "text":
        return {"ok": False, "error": "A KPI has to be numeric. Choose Percent or Number and set a target."}
    unit = b.get("unit") if b.get("unit") in UNITS else "%"
    target = _num(b.get("target")) if str(b.get("target") or "").strip() != "" else None
    if str(b.get("target") or "").strip() != "" and target is None:
        return {"ok": False, "error": "Target must be a number."}
    if conn.execute("SELECT 1 FROM ck_metrics WHERE customer_group=? AND lower(name)=?", (group, name.lower())).fetchone():
        return {"ok": False, "error": "This client already has a metric with that name."}
    mid = _next(conn, "ck_metrics", "metric_id")
    conn.execute("INSERT INTO ck_metrics (metric_id, customer_group, name, unit, target, higher_better, created_by, created_at) VALUES (?,?,?,?,?,?,?,?)",
                 (mid, group, name, unit, target, 0 if str(b.get("higher_better")) in ("0", "false", "False") else 1,
                  user["name"] or user["email"], core.NOW()))
    conn.commit()
    return {"ok": True, "metric_id": mid}


def no_target(metrics):
    """Names of the KPIs that have no target number yet - these may not go to the client."""
    return [m["name"] for m in metrics if m["target"] is None or str(m["target"]).strip() == ""]


def set_status(conn, user, metrics, b):
    """Move one or more metrics (all of one client) to internal / shared / confirmed. Shared needs the date it was
    sent and who it went to; confirmed needs the date, who at the client confirmed and how. Every move is logged."""
    import datetime as _dt
    to = _s(b.get("status"), 12)
    if to not in STATUSES:
        return {"ok": False, "error": "Pick Internal draft, Shared with client or Client confirmed."}
    on = _s(b.get("on_date"), 10)
    who = _s(b.get("with"), 120)
    via = _s(b.get("via"), 20)
    note = _s(b.get("note"), 300)
    today = _dt.date.today().isoformat()
    if to != "internal":
        try:
            d = _dt.date.fromisoformat(on)
        except Exception:
            return {"ok": False, "error": "Enter the date (YYYY-MM-DD)."}
        if d.isoformat() > today:
            return {"ok": False, "error": "The date can't be in the future."}
        if not who:
            return {"ok": False, "error": ("Who at the client confirmed it?" if to == "confirmed" else "Who at the client was it shared with?")}
        if to == "confirmed":
            if via not in VIAS:
                return {"ok": False, "error": "How was it confirmed (email, meeting, MoM, call)?"}
    else:
        on, who, via = "", "", ""
    if to != "internal":
        miss = no_target(metrics)
        if miss:
            return {"ok": False, "error": "Set a target number first for: %s. A KPI can go to the client only once its target is set (use the \u270e edit button)." % ", ".join(miss[:6]) + (" and %d more" % (len(miss) - 6) if len(miss) > 6 else "")}
    actor = user["name"] or user["email"]
    n = 0
    for m in metrics:
        was = m["status"] if m["status"] in STATUSES else "internal"
        shared_on = m["shared_on"] if "shared_on" in m.keys() else None
        if to == "shared":
            shared_on = on
        elif to == "internal":
            shared_on = None
        conn.execute("UPDATE ck_metrics SET status=?, status_on=?, status_by=?, status_with=?, status_via=?, status_note=?, shared_on=? WHERE metric_id=?",
                     (to, on or None, actor, who or None, via or None, note or None, shared_on, m["metric_id"]))
        conn.execute("INSERT INTO ck_status_log (metric_id, customer_group, metric, ts, actor, from_status, to_status, on_date, with_person, via, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                     (m["metric_id"], m["customer_group"], m["name"], core.NOW(), actor, was, to, on, who, via, note))
        n += 1
    conn.commit()
    return {"ok": True, "updated": n}


def export_xlsx(conn, groups, clients):
    """KAM-wise workbook: one sheet per KAM, each account group as a band with its KPIs (status, dates, who) below it."""
    import io
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    snap = snapshot(conn, groups)
    by_kam = {}
    for c in clients:
        by_kam.setdefault(c["kam"] or "No KAM", []).append(c)
    wb = openpyxl.Workbook()
    sm = wb.active
    sm.title = "Summary"
    NAVY = PatternFill("solid", fgColor="1F3A5F")
    BAND = PatternFill("solid", fgColor="DCE8F7")
    thin = Side(style="thin", color="D0D7DE")
    COL = {"internal": "6B7280", "shared": "B45309", "confirmed": "15803D"}
    LBL = {"internal": "Internal draft", "shared": "Shared with client", "confirmed": "Client confirmed"}
    head = ["Account group / KPI", "Target", "Status", "Date", "Client contact", "How", "Note", "Updated by"]
    sm.append(["KAM", "Account groups", "With KPIs", "KPIs", "Internal draft", "Shared with client", "Client confirmed", "% confirmed"])
    for c in sm[1]:
        c.font = Font(bold=True, color="FFFFFF"); c.fill = NAVY
    tot = [0] * 6
    used = set()
    for kam in sorted(by_kam, key=lambda x: (x == "No KAM", x.lower())):
        nm = "".join(ch for ch in kam if ch not in '[]:*?/\\')[:31] or "KAM"
        while nm in used:
            nm = nm[:28] + "_" + str(len(used))
        used.add(nm)
        ws = wb.create_sheet(nm)
        ws.sheet_view.showGridLines = False
        ws.append(head)
        for c in ws[1]:
            c.font = Font(bold=True, color="FFFFFF"); c.fill = NAVY
        cnt = {"internal": 0, "shared": 0, "confirmed": 0}
        gw = 0
        for c in sorted(by_kam[kam], key=lambda x: (not snap["metrics"].get(x["group"]), x["group"].lower())):
            ms = snap["metrics"].get(c["group"], [])
            k = {"internal": 0, "shared": 0, "confirmed": 0}
            for m in ms:
                k[m["status"]] += 1
            gw += 1 if ms else 0
            ws.append([c["group"], "", ("%d KPIs: %d confirmed, %d shared, %d internal" % (len(ms), k["confirmed"], k["shared"], k["internal"])) if ms else "No KPIs added yet"])
            for cell in ws[ws.max_row]:
                cell.font = Font(bold=True); cell.fill = BAND
            for m in ms:
                cnt[m["status"]] += 1
                tg = "" if m["target"] is None else (("%g" % m["target"]) + ("%" if m["unit"] == "%" else ""))
                ws.append(["    " + (m["name"] or ""), tg, LBL[m["status"]], m["status_on"] or "", m["status_with"] or "", m["status_via"] or "", m["status_note"] or "", m["status_by"] or ""])
                r = ws.max_row
                ws.cell(r, 3).font = Font(bold=True, color=COL[m["status"]])
                for cell in ws[r]:
                    cell.alignment = Alignment(vertical="top", wrap_text=True); cell.border = Border(bottom=thin)
            ws.append([])
        for col, w in zip("ABCDEFGH", (54, 10, 20, 12, 26, 12, 34, 20)):
            ws.column_dimensions[col].width = w
        ws.freeze_panes = "A2"
        n = sum(cnt.values())
        row = [kam, len(by_kam[kam]), gw, n, cnt["internal"], cnt["shared"], cnt["confirmed"], (cnt["confirmed"] / n) if n else 0]
        sm.append(row)
        sm.cell(sm.max_row, 8).number_format = "0%"
        for i, v in enumerate(row[1:7]):
            tot[i] += v
    sm.append(["Total"] + tot + [(tot[5] / tot[2]) if tot[2] else 0])
    sm.cell(sm.max_row, 8).number_format = "0%"
    for c in sm[sm.max_row]:
        c.font = Font(bold=True)
    sm.column_dimensions["A"].width = 24
    for col in "BCDEFGH":
        sm.column_dimensions[col].width = 18
    bio = io.BytesIO()
    wb.save(bio)
    return bio.getvalue()


def metric_update(conn, user, m, b):
    """Edit a KPI's name, unit, target or direction. If the client had already been sent or had confirmed the old
    definition and something material changes, the KPI goes back to Internal draft (logged) so a changed KPI is
    never shown as agreed by the client."""
    name = _s(b.get("name"), 120)
    if not name:
        return {"ok": False, "error": "Give the KPI a name."}
    if b.get("unit") == "text":
        return {"ok": False, "error": "A KPI has to be numeric. Choose Percent or Number and set a target."}
    unit = b.get("unit") if b.get("unit") in UNITS else ("number" if m["unit"] == "text" else m["unit"])
    tgt_raw = str(b.get("target") if b.get("target") is not None else "").strip()
    target = _num(tgt_raw) if tgt_raw != "" else None
    if tgt_raw != "" and target is None:
        return {"ok": False, "error": "Target must be a number."}
    hb = 0 if str(b.get("higher_better")) in ("0", "false", "False") else 1
    if conn.execute("SELECT 1 FROM ck_metrics WHERE customer_group=? AND lower(name)=? AND metric_id<>?",
                    (m["customer_group"], name.lower(), m["metric_id"])).fetchone():
        return {"ok": False, "error": "This client already has a KPI with that name."}
    old_hb = 1 if (m["higher_better"] is None or m["higher_better"]) else 0
    changed = (name != (m["name"] or "")) or unit != m["unit"] or target != m["target"] or (hb != old_hb)
    conn.execute("UPDATE ck_metrics SET name=?, unit=?, target=?, higher_better=? WHERE metric_id=?", (name, unit, target, hb, m["metric_id"]))
    reset = False
    was = m["status"] if m["status"] in STATUSES else "internal"
    if changed and was != "internal":
        actor = user["name"] or user["email"]
        conn.execute("UPDATE ck_metrics SET status='internal', status_on=NULL, status_by=?, status_with=NULL, status_via=NULL, status_note=NULL, shared_on=NULL WHERE metric_id=?",
                     (actor, m["metric_id"]))
        conn.execute("INSERT INTO ck_status_log (metric_id, customer_group, metric, ts, actor, from_status, to_status, on_date, with_person, via, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                     (m["metric_id"], m["customer_group"], name, core.NOW(), actor, was, "internal", "", "", "", "KPI edited after it was " + was))
        reset = True
    conn.commit()
    return {"ok": True, "reset": reset, "changed": changed}


def metric_delete(conn, user, mid):
    conn.execute("DELETE FROM ck_values WHERE metric_id=?", (mid,))
    conn.execute("DELETE FROM ck_metrics WHERE metric_id=?", (mid,))
    conn.commit()
    return {"ok": True}


def value_save(conn, user, m, entries):
    """entries: {"2026-11": "75", ...}. An empty value clears that month."""
    actor = user["name"] or user["email"]
    n = 0
    for month, raw in (entries or {}).items():
        month = _s(month, 7)
        if len(month) != 7 or month[4] != "-" or not (month[:4] + month[5:]).isdigit():
            continue
        val = _s(raw, 200)
        if val == "":
            conn.execute("DELETE FROM ck_values WHERE metric_id=? AND month=?", (m["metric_id"], month))
            n += 1
            continue
        if m["unit"] != "text":
            x = _num(val)
            if x is None:
                return {"ok": False, "error": "%s: enter a number for %s." % (month, m["name"])}
            val = ("%g" % x)
        conn.execute("DELETE FROM ck_values WHERE metric_id=? AND month=?", (m["metric_id"], month))
        conn.execute("INSERT INTO ck_values (metric_id, month, value, updated_by, updated_at) VALUES (?,?,?,?,?)",
                     (m["metric_id"], month, val, actor, core.NOW()))
        n += 1
    conn.commit()
    return {"ok": True, "saved": n}


def person_add(conn, user, group, b):
    ensure_tables(conn)
    name = _s(b.get("name"), 120)
    if not name:
        return {"ok": False, "error": "Enter the person's name."}
    try:
        level = int(b.get("level"))
    except Exception:
        level = 0
    if level not in LEVELS:
        return {"ok": False, "error": "Pick a level (L1, L2 or L3)."}
    email = _s(b.get("email"), 160)
    if email and ("@" not in email or " " in email):
        return {"ok": False, "error": "That e-mail address does not look right."}
    pid = _next(conn, "ck_people", "person_id")
    conn.execute("INSERT INTO ck_people (person_id, customer_group, level, name, designation, email, phone, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
                 (pid, group, level, name, _s(b.get("designation"), 120), email, _s(b.get("phone"), 40),
                  user["name"] or user["email"], core.NOW()))
    conn.commit()
    return {"ok": True, "person_id": pid}


def person_delete(conn, user, pid):
    conn.execute("DELETE FROM ck_people WHERE person_id=?", (pid,))
    conn.commit()
    return {"ok": True}


# ------------------------------------------------------------------ Excel import
import re as _re

_PRE = _re.compile(r"^\s*custom\s*kpi\s*:\s*", _re.I)


def _top_split(text, seps):
    """Split on any of `seps` that sit outside (...) brackets. seps: list of regexes."""
    out, depth, buf, i = [], 0, "", 0
    rx = _re.compile("|".join("(?:%s)" % s for s in seps), _re.I)
    while i < len(text):
        ch = text[i]
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(0, depth - 1)
        if depth == 0:
            m = rx.match(text, i)
            if m and m.end() > i:
                out.append(buf)
                buf, i = "", m.end()
                continue
        buf += ch
        i += 1
    out.append(buf)
    return [x.strip(" \t\r\n,;") for x in out if x and x.strip(" \t\r\n,;")]


def _clean_num(s):
    return _re.sub(r"^\s*\d+\s*[.)]\s+", "", s).strip()


def _people_in(cell):
    """'A(a@x.com), B(b@x.com)' / '1. A, 2. B' / 'A and B' -> [(name, email)]"""
    out = []
    for part in _top_split(str(cell or ""), [r",", r";", r"\n", r"\s+and\s+", r"\s+&\s+"]):
        part = _clean_num(part)
        m = _re.match(r"^(.*?)\s*\((.*)\)\s*$", part)
        email = ""
        name = part
        if m:
            name, inner = m.group(1).strip(), m.group(2)
            e = _re.search(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", inner)
            email = e.group(0) if e else ""
        if name:
            out.append((name[:120], email))
    return out


def _desigs_in(cell, n):
    """Designations for n people from one cell; returns a list of n strings."""
    raw = str(cell or "").strip()
    if not raw or not n:
        return [""] * n
    parts = []
    for p in _top_split(raw, [r",", r";", r"\n", r"\s+and\s+", r"\s+&\s+"]):
        p = _clean_num(p)
        m = _re.match(r"^[^()]*\((.*)\)\s*$", p)
        parts.append((m.group(1).strip(" ,|") if m else p)[:120])
    if len(parts) == n:
        return parts
    if len(parts) == 1:
        return parts * n
    return [raw[:120]] * n


def parse_xlsx(data):
    """Reads the KPI and Hierarchy sheets. Returns {group: {"kpis": [..], "people": [(level, name, designation, email)]}}."""
    import io, openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    out = {}
    def sheet(name):
        for ws in wb.worksheets:
            if ws.title.strip().lower() == name:
                return ws
    def head(ws):
        hdr = {}
        for i, c in enumerate(next(ws.iter_rows(min_row=1, max_row=1, values_only=True))):
            if c is not None:
                hdr[str(c).strip().lower()] = i
        return hdr
    k = sheet("kpi")
    if k is not None:
        h = head(k)
        gi, ki = h.get("group"), h.get("kpis", h.get("kpi"))
        for r in k.iter_rows(min_row=2, values_only=True):
            g = str(r[gi] or "").strip() if gi is not None else ""
            if not g or ki is None or not r[ki]:
                continue
            for n in str(r[ki]).split("|||"):
                n = _PRE.sub("", n).strip(" ,;\n")
                # "A, B, C" is three KPIs, but a drill-down description ("X → a, b, c") stays one
                for one in ([n] if "→" in n else [x.strip(" ,;") for x in n.split(",")]):
                    if one:
                        out.setdefault(g, {"kpis": [], "people": []})["kpis"].append(one[:200])
    p = sheet("hierarchy")
    if p is not None:
        h = head(p)
        gi = h.get("group")
        for r in p.iter_rows(min_row=2, values_only=True):
            g = str(r[gi] or "").strip() if gi is not None else ""
            if not g:
                continue
            for L in (1, 2, 3):
                ni, di = h.get("l%d name" % L), h.get("l%d designation" % L)
                nm = r[ni] if ni is not None else None
                if not nm or not str(nm).strip():
                    continue
                ppl = _people_in(nm)
                ds = _desigs_in(r[di] if di is not None else "", len(ppl))
                for (name, email), d in zip(ppl, ds):
                    out.setdefault(g, {"kpis": [], "people": []})["people"].append((L, name, d, email))
    return out


def _norm(s):
    return _re.sub(r"\s+", " ", str(s or "")).strip().lower()


def import_apply(conn, user, parsed, group_names, dry_run=True):
    """Match sheet groups to CRM groups by name, then add any KPI / person that is not already there."""
    ensure_tables(conn)
    by = {_norm(g): g for g in group_names}
    rep = {"groups_in_sheet": len(parsed), "matched": 0, "unmatched": [], "metrics_added": 0, "metrics_existing": 0,
           "people_added": 0, "people_existing": 0, "details": []}
    actor = user["name"] or user["email"]
    for g, v in parsed.items():
        crm = by.get(_norm(g))
        if not crm:
            rep["unmatched"].append(g)
            continue
        rep["matched"] += 1
        have_m = {_norm(r["name"]) for r in conn.execute("SELECT name FROM ck_metrics WHERE customer_group=?", (crm,))}
        have_p = {(r["level"], _norm(r["name"])) for r in conn.execute("SELECT level, name FROM ck_people WHERE customer_group=?", (crm,))}
        am = ap = 0
        for n in v["kpis"]:
            if _norm(n) in have_m:
                rep["metrics_existing"] += 1
                continue
            have_m.add(_norm(n))
            am += 1
            if not dry_run:
                conn.execute("INSERT INTO ck_metrics (metric_id, customer_group, name, unit, target, higher_better, created_by, created_at) VALUES (?,?,?,?,?,?,?,?)",
                             (_next(conn, "ck_metrics", "metric_id"), crm, n, "number", None, 1, actor, core.NOW()))
        for (L, name, d, email) in v["people"]:
            if (L, _norm(name)) in have_p:
                rep["people_existing"] += 1
                continue
            have_p.add((L, _norm(name)))
            ap += 1
            if not dry_run:
                conn.execute("INSERT INTO ck_people (person_id, customer_group, level, name, designation, email, phone, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
                             (_next(conn, "ck_people", "person_id"), crm, L, name, d, email, "", actor, core.NOW()))
        rep["metrics_added"] += am
        rep["people_added"] += ap
        rep["details"].append({"group": crm, "metrics": am, "people": ap})
    if not dry_run:
        conn.commit()
    return rep
