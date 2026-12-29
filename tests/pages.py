"""Compare GitHub Pages with npm run build:pages without using credentials."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

BASE = "https://danyvx.github.io/Danial-Hassan-Portfolio/"
BUILD = Path(__file__).resolve().parents[1] / ".pages" / "Danial-Hassan-Portfolio"


def check(path):
    with urlopen(BASE + path, timeout=30) as response:
        assert response.status == 200 and response.geturl() == BASE + path, path
        assert response.read() == (BUILD / (path or "index.html")).read_bytes(), path


if __name__ == "__main__":
    html = (BUILD / "index.html").read_text(encoding="utf-8")
    assert f'rel="canonical" href="{BASE}"' in html
    assert f'property="og:image" content="{BASE}media/portfolio.jpg"' in html
    assert 'name="robots" content="index,follow,max-image-preview:large"' in html
    assert (BUILD / ".nojekyll").is_file()
    paths = [file.relative_to(BUILD).as_posix() for file in BUILD.rglob("*")
             if file.is_file() and file.name != ".nojekyll"]
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(check, ["", *paths]))
    print(f"Public homepage and all {len(paths)} files match the Pages build.")
    try:
        with urlopen(BASE + "unavailable/nested-page", timeout=30):
            raise AssertionError("Missing page returned success")
    except HTTPError as error:
        with error:
            assert error.code == 404
            data = error.read()
            assert data == (BUILD / "404.html").read_bytes()
            assert b'href="/Danial-Hassan-Portfolio/"' in data
            assert b"/Danial-Hassan-Portfolio/fonts/geist.woff2" in data
            assert b"noindex" in data
    print("Nested 404 returned the error page with a working project path.")
