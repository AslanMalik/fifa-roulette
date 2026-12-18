# Считает цвет верхней кромки каждого фото (слева, по центру, справа) и пишет tops.js.
# Нижняя половина экрана опускает фото под кнопку, а пустую полосу над ним заливает этими цветами.
# Запуск: python -I tools/make-tops.py
import glob, os, re
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
shots = open(os.path.join(root, 'shots.js'), encoding='utf-8').read()
focus = {int(k): int(v) for k, v in re.findall(r'^\s*(\d+): (\d+),', shots, re.M)}
BOX = 1.3  # ширина / высота видимой части фото на телефоне
out = {}
for path in sorted(glob.glob(os.path.join(root, 'shots', '*.jpg'))):
    logo = int(os.path.basename(path)[:-4])
    im = Image.open(path).convert('RGB')
    w, h = im.size
    vw = min(w, round(h * BOX))
    left = round((w - vw) * focus.get(logo, 50) / 100)
    row = im.crop((left, 0, left + vw, max(4, h // 60))).resize((3, 1), Image.BOX)
    out[logo] = ['#%02x%02x%02x' % row.getpixel((i, 0)) for i in range(3)]
body = ''.join('    %d: [%s],\n' % (k, ', '.join("'%s'" % c for c in v)) for k, v in sorted(out.items()))
open(os.path.join(root, 'tops.js'), 'w', encoding='utf-8').write(
    "// Цвет верхней кромки фото: номер команды → [слева, по центру, справа]. Собрано tools/make-tops.py.\n"
    "(function () {\n  const TOPS = {\n" + body + "  };\n"
    "  if (typeof module !== 'undefined') module.exports = TOPS;\n  else globalThis.TOPS = TOPS;\n})();\n")
print(len(out))
