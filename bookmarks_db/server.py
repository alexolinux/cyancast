import json
import os
import re
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

DATABASE_PATH = os.environ.get("DATABASE_PATH", "/data/bookmarks.db")


def connect():
    db = sqlite3.connect(DATABASE_PATH)
    db.row_factory = sqlite3.Row
    db.execute("""CREATE TABLE IF NOT EXISTS bookmarks (
        stationuuid TEXT PRIMARY KEY,
        station_json TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )""")
    return db


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_json(204, {})

    def do_GET(self):
        if urlparse(self.path).path != "/bookmarks":
            return self.send_json(404, {"error": "Not found"})
        with connect() as db:
            rows = db.execute("SELECT station_json FROM bookmarks ORDER BY created_at, rowid").fetchall()
        self.send_json(200, [json.loads(row[0]) for row in rows])

    def do_POST(self):
        if urlparse(self.path).path != "/bookmarks":
            return self.send_json(404, {"error": "Not found"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            station = json.loads(self.rfile.read(length))
            if not isinstance(station, dict) or not isinstance(station.get("stationuuid"), str) or not station["stationuuid"].strip():
                return self.send_json(400, {"error": "stationuuid is required"})
            with connect() as db:
                db.execute("INSERT INTO bookmarks (stationuuid, station_json) VALUES (?, ?) ON CONFLICT(stationuuid) DO UPDATE SET station_json = excluded.station_json",
                           (station["stationuuid"], json.dumps(station)))
            self.send_json(201, station)
        except (ValueError, json.JSONDecodeError):
            self.send_json(400, {"error": "Invalid JSON"})

    def do_DELETE(self):
        match = re.fullmatch(r"/bookmarks/([^/]+)", urlparse(self.path).path)
        if not match:
            return self.send_json(404, {"error": "Not found"})
        with connect() as db:
            db.execute("DELETE FROM bookmarks WHERE stationuuid = ?", (match.group(1),))
        self.send_json(200, {"success": True})

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    connect().close()
    ThreadingHTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
