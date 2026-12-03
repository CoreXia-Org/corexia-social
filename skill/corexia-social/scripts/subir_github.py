#!/usr/bin/env python3
"""Sube PNGs a un repo público de GitHub y devuelve sus URLs raw (para Metricool).

Uso:
  python subir_github.py --repo usuario/repo --carpeta 2026-11-19-seo-geo img1.png img2.png ...
  python subir_github.py --repo usuario/repo --historial "2026-11-19 | Mito | SEO vs GEO | instagram,gbp"
Token: variable de entorno GITHUB_TOKEN o --token-file (por defecto .corexia-secrets/github_token).
Imprime un JSON con las URLs en orden.
"""
import argparse, base64, json, os, sys, urllib.request, urllib.error
from pathlib import Path

def api(method, url, token, body=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None,
        headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                 "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "corexia-social"})
    try:
        with urllib.request.urlopen(req) as r:
            return json.loads(r.read() or "{}")
    except urllib.error.HTTPError as e:
        if method == "GET" and e.code in (404, 409):  # no existe o repo vacío
            return None
        sys.exit(f"GitHub {e.code}: {e.read().decode()[:300]}")

def put(repo, branch, path, content_bytes, msg, token):
    url = f"https://api.github.com/repos/{repo}/contents/{path}"
    cur = api("GET", f"{url}?ref={branch}", token)
    body = {"message": msg, "branch": branch, "content": base64.b64encode(content_bytes).decode()}
    if cur and "sha" in cur:
        body["sha"] = cur["sha"]
    try:
        api("PUT", url, token, body)
    except SystemExit:
        # repo vacío: GitHub no acepta "branch" hasta el primer commit
        body.pop("branch", None)
        api("PUT", url, token, body)
    return f"https://raw.githubusercontent.com/{repo}/{branch}/{path}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True); ap.add_argument("--rama", default="main")
    ap.add_argument("--carpeta"); ap.add_argument("--historial"); ap.add_argument("archivos", nargs="*")
    ap.add_argument("--token-file", default=".corexia-secrets/github_token")
    a = ap.parse_args()
    token = os.environ.get("GITHUB_TOKEN") or (Path(a.token_file).read_text().strip() if Path(a.token_file).exists() else None)
    if not token:
        sys.exit("No hay token: define GITHUB_TOKEN o crea .corexia-secrets/github_token")
    if a.historial:
        url = f"https://api.github.com/repos/{a.repo}/contents/historial.md?ref={a.rama}"
        cur = api("GET", url, token)
        prev = base64.b64decode(cur["content"]).decode() if cur else "# Historial de publicaciones Corexia\n\n"
        put(a.repo, a.rama, "historial.md", (prev.rstrip("\n") + "\n- " + a.historial + "\n").encode(), "docs: actualizar historial de publicaciones", token)
        print(json.dumps({"historial": "ok"}))
    if a.archivos:
        if not a.carpeta:
            sys.exit("Indica --carpeta")
        urls = [put(a.repo, a.rama, f"posts/{a.carpeta}/{Path(f).name}", Path(f).read_bytes(),
                    f"feat: añadir imagen {Path(f).name} de {a.carpeta}", token) for f in a.archivos]
        print(json.dumps({"urls": urls}, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
