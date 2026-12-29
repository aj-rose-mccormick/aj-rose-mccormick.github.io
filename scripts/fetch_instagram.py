#!/usr/bin/env python3
"""Fetch the latest Instagram posts and save them into the site.

Run by .github/workflows/instagram-feed.yml. Needs the IG_TOKEN secret
(an Instagram API access token). Writes data/feed.json and images/feed/*.jpg.
If a fetch fails, the existing feed is left untouched.
"""
import io, json, os, sys, urllib.parse, urllib.request
from PIL import Image

API = "https://graph.instagram.com"
LIMIT = 24
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "images", "feed")
OUT = os.path.join(ROOT, "data", "feed.json")


def get(url, params):
    with urllib.request.urlopen(url + "?" + urllib.parse.urlencode(params), timeout=60) as r:
        return json.load(r)


def refresh(token):
    """Extend the token another 60 days. Returns the new token or None."""
    try:
        d = get(API + "/refresh_access_token", {"grant_type": "ig_refresh_token", "access_token": token})
        return d.get("access_token")
    except Exception as e:  # too new to refresh, or a network hiccup: not fatal
        print("Token refresh skipped:", e)
        return None


def main():
    token = os.environ.get("IG_TOKEN", "").strip()
    if not token:
        print("IG_TOKEN is not set; nothing to do.")
        return 0

    new = refresh(token)
    if new and new != token:
        print("::add-mask::" + new)
        with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
            f.write("new_token=" + new + "\n")

    fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp"
    data = get(API + "/me/media", {"fields": fields, "limit": LIMIT, "access_token": token}).get("data", [])
    if not data:
        print("No posts returned; keeping the existing feed.")
        return 0

    os.makedirs(IMG_DIR, exist_ok=True)
    posts, keep = [], set()
    for m in data:
        src = m.get("thumbnail_url") if m.get("media_type") == "VIDEO" else m.get("media_url")
        if not src:
            continue
        name = m["id"] + ".jpg"
        path = os.path.join(IMG_DIR, name)
        if not os.path.exists(path):
            try:
                with urllib.request.urlopen(src, timeout=60) as r:
                    im = Image.open(io.BytesIO(r.read())).convert("RGB")
                im.thumbnail((720, 900))
                im.save(path, "JPEG", quality=82, progressive=True, optimize=True)
            except Exception as e:
                print("Skipped image for", m["id"], e)
                continue
        keep.add(name)
        posts.append({
            "image": "/images/feed/" + name,
            "link": m.get("permalink", ""),
            "caption": (m.get("caption") or "")[:300],
            "type": m.get("media_type", "IMAGE"),
            "date": m.get("timestamp", ""),
        })

    for f in os.listdir(IMG_DIR):  # drop images of posts no longer in the feed
        if f.endswith(".jpg") and f not in keep:
            os.remove(os.path.join(IMG_DIR, f))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump({"posts": posts}, f, indent=1, ensure_ascii=False)
    print("Saved", len(posts), "posts.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
