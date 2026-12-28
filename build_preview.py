"""Build an optional standalone preview from the editable website files.

Usage: python build_preview.py
Only Python's standard library is required. Open preview.html afterward.
"""
from pathlib import Path
import base64
import sys


def main() -> None:
    root = Path(__file__).resolve().parent
    required = ['index.html', 'style.css', 'config.js', 'resume-data.js',
                'script.js', 'favicon.svg', 'assets/Shreyas-K-M-Resume.docx']
    missing = [name for name in required if not (root / name).is_file()]
    if missing:
        raise FileNotFoundError('Required website files are missing: ' + ', '.join(missing))
    html = (root / 'index.html').read_text(encoding='utf-8')
    css = (root / 'style.css').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>')
    icon = base64.b64encode((root / 'favicon.svg').read_bytes()).decode('ascii')
    html = html.replace('href="favicon.svg"', 'href="data:image/svg+xml;base64,' + icon + '"')
    docx = base64.b64encode((root / required[-1]).read_bytes()).decode('ascii')
    for filename in ['config.js', 'resume-data.js', 'script.js']:
        script = (root / filename).read_text(encoding='utf-8').replace('</script', '<\\/script')
        if filename == 'config.js':
            script += '\nwindow.PORTFOLIO_RESUME_BASE64 = "' + docx + '";\n'
        html = html.replace('<script src="' + filename + '" defer></script>', '')
        html = html.replace('</body>', '<script>\n' + script + '\n</script>\n</body>')
    uri = 'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,' + docx
    html = html.replace('href="assets/Shreyas-K-M-Resume.docx"', 'href="' + uri + '"')
    output = root / 'preview.html'
    output.write_text(html, encoding='utf-8')
    print('Created ' + str(output))


if __name__ == '__main__':
    try:
        main()
    except (OSError, UnicodeError) as error:
        print('Could not build preview: ' + str(error), file=sys.stderr)
        raise SystemExit(1)
