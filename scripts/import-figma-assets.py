"""Раскладывает выгрузку из Figma (PNG @2x) по папкам проекта.

Запуск: python3 scripts/import-figma-assets.py <папка с распакованными архивами>
Ожидаемые подпапки: uikit, login, map, location, game (по одному экспорту на экран).
Крупные иллюстрации сохраняются в WebP, мелкая графика интерфейса остаётся в PNG.
"""
import os
import sys
from PIL import Image

SRC = sys.argv[1]
DST = os.path.join(os.path.dirname(__file__), '..', 'src', 'shared', 'assets')


def find(folder, name):
    path = os.path.join(SRC, folder)
    for entry in os.listdir(path):
        if entry in (name + '.png', name + '.jpg'):
            return os.path.join(path, entry)
    for root, _, files in os.walk(path):
        for entry in files:
            if entry in (name + '.png', name + '.jpg'):
                return os.path.join(root, entry)
    raise FileNotFoundError(f'{folder}/{name}')


def save(image, target, quality=None):
    out = os.path.join(DST, target)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if target.endswith('.webp'):
        image.save(out, 'WEBP', quality=quality or 88, method=6)
    elif target.endswith('.avif'):
        image.save(out, 'AVIF', quality=quality or 60, speed=4)
    else:
        image.save(out, 'PNG', optimize=True)
    print(f'{target:58} {image.size[0]}x{image.size[1]:<5} {os.path.getsize(out) // 1024} KB')


def copy(folder, name, target, crop=None, quality=None, opaque=False):
    image = Image.open(find(folder, name))
    image = image.convert('RGB' if opaque else 'RGBA')
    if crop:
        image = image.crop(crop)
    save(image, target, quality)
    return image


def picture(folder, name, base, crop=None, opaque=True):
    """Тяжёлая иллюстрация в трёх файлах.

    AVIF в размере кадра (@1x) и вдвое крупнее (@2x): браузер берёт тот, которого
    хватает экрану. WebP @1x остаётся запасным для браузеров без AVIF.
    """
    image = Image.open(find(folder, name)).convert('RGB' if opaque else 'RGBA')
    if crop:
        image = image.crop(crop)
    half = image.resize((round(image.width / 2), round(image.height / 2)), Image.LANCZOS)
    save(image, base + '@2x.avif', 50 if opaque else 60)
    save(half, base + '@1x.avif', 62)
    save(half, base + '@1x.webp', 78 if opaque else 86)
    if opaque:
        # Крошечная копия для размытых полей вокруг кадра: её всё равно размывает CSS.
        save(image.resize((360, round(360 * image.height / image.width)), Image.LANCZOS),
             base + '@blur.webp', 60)


# Рамки из UI Kit (нарезка 3-slice и 9-slice описана в секции 13 макета).
# У пилюли справа 15 px пустого поля (30 px в @2x), его обрезаем.
copy('uikit', 'desktop-pill@2x', 'ui/frame/desktop-pill@2x.png', crop=(0, 0, 274, 128))
copy('uikit', 'desktop-title@2x', 'ui/frame/desktop-title@2x.png')
copy('uikit', 'desktop-btn-primary@2x', 'ui/frame/desktop-btn-primary@2x.png')
copy('uikit', 'desktop-btn-secondary@2x', 'ui/frame/desktop-btn-secondary@2x.png')
copy('uikit', 'desktop-panel@2x', 'ui/frame/desktop-panel@2x.png')

# HUD
copy('game', 'HUD · Аватар и уровень', 'ui/hud/avatar-demo@2x.png')
copy('game', 'HUD · Колокольчик, сундук, шестерёнка', 'ui/hud/menu-icons@2x.png')
copy('game', 'Кнопка · Назад', 'ui/hud/button-back@2x.png')
copy('game', 'Иконка-2', 'ui/hud/button-pause@2x.png')
copy('game', 'Иконка-1', 'ui/hud/button-sound@2x.png')
copy('game', 'Иконка', 'ui/icon/gem@2x.png')
copy('game', 'HUD · Иконка', 'ui/icon/heart@2x.png')
copy('game', 'HUD · Иконка-1', 'ui/icon/fire@2x.png')
copy('game', 'HUD · Таймер-1', 'ui/icon/hourglass@2x.png')

# Игра «Совпадающие пары»
picture('game', 'Картинка · 1', 'games/matching-pairs/background')
copy('game', 'Ячейка · 2', 'games/matching-pairs/card-closed@2x.webp', quality=92)
copy('game', 'Ячейка · 1', 'games/matching-pairs/card-open@2x.webp', quality=92)
copy('game', 'Шкала загрузки', 'games/matching-pairs/progress-track@2x.png')
copy('game', 'Кнопка · Начать заново', 'games/matching-pairs/button-restart@2x.png')

# Вход
picture('login', 'Фон', 'screens/login/background')
copy('login', 'Персонаж · 304×456', 'screens/login/character-man@2x.webp', quality=92)
copy('login', 'Персонаж · 435×436', 'screens/login/character-woman@2x.webp', quality=92)
copy('login', 'Персонаж · 122×203', 'screens/login/character-sarmak@2x.webp', quality=92)
copy('login', 'Логотип', 'screens/login/logo@2x.webp', quality=92)
copy('login', '• rpg-игра Саьрмак • Изучай ингушский язык вместе с героями ',
     'screens/login/logo-ring@2x.png')
copy('login', 'Иконка · Замок', 'screens/login/icon-lock@2x.png')
# Значки внутри панели отдельными слоями не выгружались, вырезаем их из панели.
# Панель стоит в точке 483,235 кадра, координаты ниже в пикселях @2x.
copy('login', 'Панель · Вход', 'screens/login/icon-mail@2x.png', crop=(126, 358, 174, 406))
copy('login', 'Панель · Вход', 'screens/login/icon-eye@2x.png', crop=(790, 472, 838, 520))
copy('login', 'Панель · Вход', 'screens/login/icon-yandex@2x.png', crop=(112, 862, 154, 904))
copy('login', 'Панель · Вход', 'screens/login/icon-vk@2x.png', crop=(522, 854, 580, 912))

# Карта
picture('map', 'Фон', 'screens/map/background')
picture('map', 'Панель · Малгобек', 'screens/map/nodes', opaque=False)
copy('map', 'Компонент · Боковое меню карты', 'screens/map/side-menu@2x.webp', quality=92)
copy('map', 'Компонент · Панели справа сверху', 'screens/map/right-panels@2x.webp', quality=92)
copy('map', 'Панель · Диалог с саьрмаком', 'screens/map/sarmak-dialog@2x.webp', quality=92)

# Блок «Сейчас онлайн» собирается из отдельных слоёв в одну картинку.
# Координаты слоёв в кадре, блок занимает область 1141,481 281×98.
ox, oy = 1141, 481
online = Image.new('RGBA', (281 * 2, 98 * 2), (0, 0, 0, 0))
for name, x, y in [
    ('Картинка · 3', 1141, 481), ('Сейчас онлайн', 1146, 491),
    ('Иконка-5', 1158, 524), ('Иконка-4', 1198, 529), ('Иконка-7', 1233, 530),
    ('Иконка-9', 1269, 531), ('Иконка-6', 1303, 527), ('Иконка-8', 1341, 530),
    ('Иконка-10', 1377, 532), ('+6', 1386, 537),
]:
    layer = Image.open(find('map', name)).convert('RGBA')
    online.alpha_composite(layer, ((x - ox) * 2, (y - oy) * 2))
save(online, 'screens/map/online@2x.webp', 92)

# Локация: фон и значки занятий. У каждого слоя Group значок сверху и плашка
# с подписью снизу. Подпись верстается текстом, поэтому вырезаем только значок.
picture('location', 'HUD · Аватар и уровень', 'screens/location/background')
ICONS = {
    'Group 1749': 'sarmak-awakening', 'Group 1750': 'sarmak-flight',
    'Group 1751': 'matching-pairs', 'Group 1756': 'legend', 'Group 1757': 'maze-chase',
    'Group 1758': 'reality-shards', 'Group 1759': 'match-up', 'Group 1760': 'final-quiz',
}
for layer_name, kind in ICONS.items():
    image = Image.open(find('location', layer_name)).convert('RGBA')
    alpha = image.getchannel('A').point(lambda value: 255 if value > 40 else 0)
    width, height = image.size
    # Круг значка около 130 px (260 px в @2x). Строка заметно шире круга значит,
    # что началась плашка подписи. У узких слоёв плашка уже круга, там режем по высоте круга.
    plate_top = min(height, 258)
    for y in range(height // 3, height):
        box = alpha.crop((0, y, width, y + 1)).getbbox()
        if box and box[2] - box[0] > 290:
            plate_top = y
            break
    icon = image.crop((0, 0, width, plate_top))
    icon = icon.crop(icon.getchannel('A').point(lambda value: 255 if value > 8 else 0).getbbox())
    save(icon, f'screens/location/activity-{kind}@2x.webp', 92)

# Словарь Дошлорг. Панель со списком слов в макете один компонент, поэтому
# отдельные детали вырезаются из его растра (координаты @2x, панель стоит
# в точке 14,210 кадра).
picture('dictionary', 'Фон', 'screens/dictionary/background')
PANEL = 'Компонент · Панель со списком слов'

# Круглая кнопка озвучки. В макете она лежит на тёмной плашке, поэтому вырезаем
# диск по маске с мягким краем, тень кнопке даёт CSS.
sound = Image.open(find('dictionary', PANEL)).convert('RGBA').crop((796, 212, 888, 304))
SOUND_RADIUS = 37.5
for y in range(sound.height):
    for x in range(sound.width):
        distance = ((x - 45.5) ** 2 + (y - 45.5) ** 2) ** 0.5
        cover = max(0.0, min(1.0, SOUND_RADIUS + 0.5 - distance))
        r, g, b, _ = sound.getpixel((x, y))
        sound.putpixel((x, y), (r, g, b, round(255 * cover)))
save(sound, 'screens/dictionary/button-sound@2x.png')

# Лист карточки слова: вырезаем его и закрашиваем содержимое цветом бумаги
# (он ровный, #F5EAD2), рамка и резные углы остаются.
paper = Image.open(find('dictionary', PANEL)).convert('RGBA').crop((1808, 182, 2792, 1546))
ink = paper.getpixel((300, 1200))
for box in [(26, 86, 958, 1278), (86, 26, 898, 1338)]:
    paper.paste(ink, box)
save(paper, 'screens/dictionary/paper@2x.png')

# Вкладки словаря. В макете подписи запечены в картинку, а активное состояние
# нарисовано только у первой вкладки. Берём две пустые рамки (активную и обычную),
# закрашивая подпись цветом фона той же строки, подписи приложение выводит текстом.
panel = Image.open(find('dictionary', PANEL)).convert('RGBA')


def blank_tab(frame_box, text_box, sample_x):
    left, top, right, bottom = text_box
    for y in range(top, bottom):
        panel_row = panel.getpixel((sample_x, y))
        for x in range(left, right):
            panel.putpixel((x, y), panel_row)
    return panel.crop(frame_box)


save(blank_tab((25, 242, 286, 466), (60, 296, 254, 414), 52), 'screens/dictionary/tab-active@2x.png')
save(blank_tab((25, 480, 286, 697), (60, 500, 276, 660), 52), 'screens/dictionary/tab-idle@2x.png')
# Золотой орнамент слева от активной вкладки.
save(panel.crop((6, 290, 25, 420)), 'screens/dictionary/tab-marker@2x.png')


# Игра «Пробуждение саьрмака». Выгрузка собрана из слоёв макета скриптом
# в самом Figma (figma.exportAsync, @2x), имена файлов заданы там же.
AWK = 'games/sarmak-awakening/'
picture('awakening', 'background@2x', AWK + 'background')
for sprite in ('dragon-dark-asleep', 'dragon-brown-asleep', 'dragon-dark-awake',
               'dragon-green-awake', 'dragon-brown-awake'):
    copy('awakening', sprite + '@2x', AWK + sprite + '@2x.webp', quality=88)
# У зелёного саьрмака в макете два спящих растра, берём тот, что стоит на карточке.
copy('awakening', 'dragon-green-asleep-small@2x', AWK + 'dragon-green-asleep@2x.webp', quality=88)
copy('awakening', 'dragon-result@2x', AWK + 'hero@2x.webp', quality=88)
# Заставка: бабочка, её искристый след и плашка загрузки. Слои выгружены
# с широкими полями под свечение, обрезаем их по непрозрачной части.
for layer, target in (('splash-icon@2x', 'butterfly@2x.webp'), ('splash-picture@2x', 'trail@2x.webp'),
                      ('splash-loader@2x', 'loader@2x.webp')):
    art = Image.open(find('awakening', layer)).convert('RGBA')
    box = art.split()[3].point(lambda alpha: 255 if alpha > 10 else 0).getbbox()
    save(art.crop(box), AWK + target, 82)
    print('   bbox', layer, box)
copy('awakening', 'card-panel@2x', AWK + 'card@2x.png')
copy('awakening', 'color-plate@2x', AWK + 'plate@2x.png')
copy('awakening', 'button-listen@2x', AWK + 'button-listen@2x.png')
copy('awakening', 'button-listen-active@2x', AWK + 'button-listen-active@2x.png')
copy('awakening', 'button-next@2x', AWK + 'button-next@2x.png')
copy('awakening', 'star-outline@2x', AWK + 'star-outline@2x.png')
copy('awakening', 'star-filled@2x', AWK + 'star-filled@2x.png')
copy('awakening', 'check@2x', AWK + 'check@2x.png')

# У кнопки микрофона в макете под значком виден тёмный квадрат подложки.
# Закрашиваем его цветом диска, золотой значок остаётся.
speak = Image.open(find('awakening', 'button-speak@2x')).convert('RGBA')
disc = speak.getpixel((36, 68))
for y in range(30, 108):
    for x in range(30, 108):
        r, g, b, a = speak.getpixel((x, y))
        if max(r, g, b) < 70:
            speak.putpixel((x, y), disc)
save(speak, AWK + 'button-speak@2x.png')
