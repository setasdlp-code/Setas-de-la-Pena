#!/usr/bin/env python3
"""Read-only HTTPS verification of the exact validated Pages export; no browser fixtures or sends."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import struct
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

# A deploy that just finished can answer 404/5xx for a while on some edge nodes (a085b3e failed only for propagation).
RETRYABLE = lambda status: status == 404 or status >= 500


def fetch_with_retry(fetch, path, attempts=5, wait=15, sleep=time.sleep, fresh=lambda body: True):
    """Retry while it answers 404/5xx, the connection fails or a 200 still carries the previous deploy.

    `fresh(body)` says whether a 200 is the expected content (c45d7c57 failed 3 s after publishing
    because the edge still served the old 404.html). The last answer is returned/raised.
    """
    for attempt in range(1, attempts + 1):
        try:
            result = fetch(path)
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == attempts:
                raise
        else:
            stale = result[0] == 200 and not fresh(result[2])
            if not (RETRYABLE(result[0]) or stale) or attempt == attempts:
                return result
        sleep(wait)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--artifact', required=True, type=Path)
    parser.add_argument('--base', default='https://setas-de-la-pena.pages.dev')
    parser.add_argument('--report', required=True, type=Path)
    parser.add_argument('--attempts', type=int, default=5, help='Tries per file before failing on 404/5xx (default 5).')
    parser.add_argument('--wait', type=float, default=15, help='Seconds between tries (default 15, about 60 s in total).')
    args = parser.parse_args()
    base = args.base.rstrip('/')
    if urlsplit(base).scheme != 'https':
        parser.error('Live checks require HTTPS with normal certificate verification.')
    manifest = json.loads((args.artifact.parent / 'export-audit.json').read_text())
    report = {'base': base, 'files': [], 'routes': [], 'messageSent': False, 'syntheticProductionData': False}

    def fetch(path):
        request = urllib.request.Request(base + '/' + path.lstrip('/'), headers={'User-Agent': 'Mozilla/5.0', 'Cache-Control': 'no-cache'})
        try:
            response = urllib.request.urlopen(request, timeout=45)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            body = response.read()
            return response.status, dict((k.lower(), v) for k, v in response.headers.items()), body, response.url

    def fetch_live(path, fresh):
        return fetch_with_retry(fetch, path, args.attempts, args.wait, fresh=fresh)

    def check_file(entry):
        status, headers, body, url = fetch_live(entry['file'], lambda body: hashlib.sha256(body).hexdigest() == entry['sha256'])
        assert status == 200, (entry['file'], status)
        assert hashlib.sha256(body).hexdigest() == entry['sha256'], f"SHA mismatch: {entry['file']}"
        expected_robots = 'noindex, nofollow'  # identidad comercial §5: Gaya licence before indexing
        assert headers.get('x-robots-tag') == expected_robots, (entry['file'], headers.get('x-robots-tag'))
        cache = headers.get('cache-control', '')
        if entry['file'].startswith('_assets/'):
            assert re.search(r'\.[a-f0-9]{12}\.', entry['file']), entry['file']
            assert 'max-age=31536000' in cache and 'immutable' in cache, (entry['file'], cache)
        else:
            assert 'immutable' not in cache, (entry['file'], cache)
        return {'file': entry['file'], 'status': status, 'sha256': entry['sha256'], 'cacheControl': cache, 'robots': headers.get('x-robots-tag')}

    public_files = [entry for entry in manifest['files'] if entry['file'] not in {'_headers', '_redirects'}]
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        report['files'] = list(pool.map(check_file, public_files))
    product_routes = [(route.lstrip('/'), file) for route, file in manifest['routes'].items()
                      if route in {'/', '/home', '/shiitake', '/recetas', '/recetas-melena', '/recetas-eryngii', '/setas', '/cocina', '/tecnicas', '/cultivo', '/restaurantes', '/mundo-micelar', '/mundos', '/cuaderno'}
                      or route.startswith('/especies/')]
    for route, file in product_routes:
        expected = (args.artifact / file).read_bytes()
        status, headers, body, url = fetch_live(route, lambda body: body == expected)
        assert status == 200, route
        expected_robots = 'noindex, nofollow'
        assert headers.get('x-robots-tag') == expected_robots, (route, headers.get('x-robots-tag'))
        assert body == expected, route
        assert 'immutable' not in headers.get('cache-control', ''), route
        if route:
            text = body.decode()
            canonical = f'https://setas-de-la-pena.pages.dev/{route}'
            assert f'<link rel="canonical" href="{canonical}">' in text, route
            assert f'<meta property="og:url" content="{canonical}">' in text, route
            assert 'summary_large_image' in text and 'application/ld+json' in text, route
            assert 'typography-trials' not in text, route
        report['routes'].append({'route': '/'+route, 'status': status, 'exactValidatedHtml': True})
    for route in ['nonexistent-audit-20261015', 'nested/nonexistent-audit-20261015', '_headers', '_redirects']:
        status, headers, body, url = fetch(route)
        assert status == 404, (route, status)
        assert 'No encontramos esta página' in body.decode(), route
        assert headers.get('x-robots-tag') == 'noindex, nofollow', route
        report['routes'].append({'route': '/'+route, 'status': status, 'custom404': True})
    status, headers, body, _ = fetch('robots.txt')
    assert status == 200 and 'text/plain' in headers.get('content-type', '')
    assert 'Sitemap: https://setas-de-la-pena.pages.dev/sitemap.xml' in body.decode()
    status, headers, body, _ = fetch('sitemap.xml')
    assert status == 200 and 'xml' in headers.get('content-type', '')
    locations = [node.text for node in ET.fromstring(body).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    expected_locations = [node.text for node in ET.fromstring((args.artifact / 'sitemap.xml').read_bytes()).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    assert locations == expected_locations
    _, _, png, _ = fetch('assets/social/setas-de-la-pena.png')
    assert struct.unpack('>II', png[16:24]) == (1200,630)
    query = 'recipe=receta-arepa&scale=3&purpose=restaurante&pairing=bricolage'
    status, _, _, url = fetch('shiitake.html?' + query)
    assert status == 200 and urlsplit(url).path == '/shiitake', url
    assert parse_qs(urlsplit(url).query) == parse_qs(query), url
    for route, final in [('ds','/'),('marca','/manual'),('web','/home')]:
        status, _, _, url = fetch(route)
        assert status == 200 and urlsplit(url).path == final, (route,url)
    for retired in ['proyecto', 'proyecto.html']:
        status, _, _, url = fetch(retired + '?pairing=bricolage')
        assert status == 200 and urlsplit(url).path == '/home', (retired, url)
        assert parse_qs(urlsplit(url).query) == {'pairing': ['bricolage']}, url
    report['discovery'] = {'robots': 'passed', 'sitemap': locations, 'socialImage': [1200,630], 'legacyQueryRedirect': 'passed', 'aliases': 'passed'}
    report['result'] = 'passed'
    args.report.write_text(json.dumps(report, indent=2, ensure_ascii=False)+'\n')
    print(json.dumps({'result':'passed','files':len(report['files']),'routes':len(report['routes']),'report':str(args.report)}))


if __name__ == '__main__':
    main()
