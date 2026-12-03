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
        if entry == name + '.png':
            return os.path.join(path, entry)
    for root, _, files in os.walk(path):
        for entry in files:
            if entry == name + '.png':
                return os.path.join(root, entry)
    raise FileNotFoundError(f'{folder}/{name}')


def save(image, target, quality=None):
    out = os.path.join(DST, target)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if target.endswith('.webp'):
        image.save(out, 'WEBP', quality=quality or 88, method=6)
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
copy('game', 'Картинка · 1', 'games/matching-pairs/background.webp', quality=84, opaque=True)
copy('game', 'Ячейка · 2', 'games/matching-pairs/card-closed@2x.webp', quality=92)
copy('game', 'Ячейка · 1', 'games/matching-pairs/card-open@2x.webp', quality=92)
copy('game', 'Шкала загрузки', 'games/matching-pairs/progress-track@2x.png')
copy('game', 'Кнопка · Начать заново', 'games/matching-pairs/button-restart@2x.png')

# Вход
copy('login', 'Фон', 'screens/login/background.webp', quality=84, opaque=True)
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
copy('map', 'Фон', 'screens/map/background.webp', quality=84, opaque=True)
copy('map', 'Панель · Малгобек', 'screens/map/nodes@2x.webp', quality=90)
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
copy('location', 'HUD · Аватар и уровень', 'screens/location/background.webp', quality=84,
     opaque=True)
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
