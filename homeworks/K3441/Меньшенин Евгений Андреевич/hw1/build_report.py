#!/usr/bin/env python3
"""Build the factual HW1 report after successful game verification."""
import json
from collections import Counter
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle,
)

ROOT = Path(__file__).resolve().parent
records = json.loads((ROOT / 'progress.json').read_text())
counts = Counter(r['game'] for r in records if r.get('accepted'))
assert counts == {'froggy': 24, 'garden': 28, 'git': 20}, counts
assert len({(r['game'], str(r['level'])) for r in records}) == 72
for name in ('Times New Roman', 'Times New Roman Bold', 'Times New Roman Italic'):
    pdfmetrics.registerFont(TTFont(name, '/System/Library/Fonts/Supplemental/' + name + '.ttf'))
pdfmetrics.registerFontFamily('Times New Roman', normal='Times New Roman',
                            bold='Times New Roman Bold', italic='Times New Roman Italic',
                            boldItalic='Times New Roman Bold')

styles = getSampleStyleSheet()
styles.add(ParagraphStyle('BodyRU', fontName='Times New Roman', fontSize=14,
                          leading=20, alignment=TA_JUSTIFY, spaceAfter=10))
styles.add(ParagraphStyle('Cover', fontName='Times New Roman', fontSize=14,
                          leading=20, alignment=TA_CENTER))
styles.add(ParagraphStyle('H1RU', fontName='Times New Roman Bold', fontSize=16,
                          leading=21, spaceAfter=12, keepWithNext=True))
styles.add(ParagraphStyle('H2RU', fontName='Times New Roman Bold', fontSize=14,
                          leading=19, spaceAfter=10, keepWithNext=True))
styles.add(ParagraphStyle('CaptionRU', fontName='Times New Roman Italic', fontSize=11,
                          leading=15, alignment=TA_CENTER, spaceBefore=7, spaceAfter=10))
styles.add(ParagraphStyle('SmallRU', fontName='Times New Roman', fontSize=11,
                          leading=15, spaceAfter=8))
styles.add(ParagraphStyle('CodeRU', fontName='Times New Roman', fontSize=12,
                          leading=17, leftIndent=8, spaceAfter=8))

def p(text, style='BodyRU'):
    return Paragraph(text, styles[style])

def code(text):
    return p(escape(text).replace('\n', '<br/>'), 'CodeRU')

def screenshot(name, caption):
    img = Image(str(ROOT / 'screenshots' / name))
    original_width, original_height = img.imageWidth, img.imageHeight
    img.drawWidth = 165 * mm
    img.drawHeight = original_height * img.drawWidth / original_width
    return [img, p(caption, 'CaptionRU')]

story = [
    p('САНКТ-ПЕТЕРБУРГСКИЙ НАЦИОНАЛЬНЫЙ<br/>ИССЛЕДОВАТЕЛЬСКИЙ УНИВЕРСИТЕТ ИТМО', 'Cover'),
    Spacer(1, 26*mm),
    p('Дисциплина: Фронт-энд разработка', 'Cover'),
    Spacer(1, 20*mm),
    p('<b>Отчет</b>', 'Cover'), Spacer(1, 6*mm),
    p('Домашняя работа №1<br/>CSS Flexbox, CSS Grid и основы Git', 'Cover'),
    Spacer(1, 27*mm),
]
identity = Table([
    [p('Выполнил:', 'BodyRU')],
    [p('Меньшенин Евгений Андреевич', 'BodyRU')],
    [p('Группа K3441', 'BodyRU')],
    [Spacer(1, 9*mm)],
    [p('Проверил:<br/>Добряков Д. И.', 'BodyRU')],
], colWidths=[94*mm], hAlign='RIGHT')
identity.setStyle(TableStyle([('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),0)]))
story += [identity, Spacer(1, 32*mm), p('Санкт-Петербург<br/>2026 г.', 'Cover'), PageBreak()]
story += [p('Задача', 'H1RU'),
          p('Пройти игры Flexbox Froggy и Grid Garden полностью. В Learn Git Branching выполнить первые четыре урока раздела основ и все уроки по удаленным репозиториям. Оформить результат по шаблону отчета и экспортировать его в PDF.'),
          p('Ход работы', 'H1RU'),
          p('08.11.2026 решения введены в обычные поля трех учебных игр с помощью автоматизации браузера Chromium. Для каждого уровня проверено подтверждение самой игры. Прогресс в хранилище браузера вручную не изменялся. Иллюстрации ниже получены непосредственно из игровых страниц.'),
          p('Итог проверки', 'H2RU')]
table = Table([[p('Учебная игра','SmallRU'), p('Выполнено','SmallRU')],
               [p('Flexbox Froggy','SmallRU'), p('24 из 24 уровней','SmallRU')],
               [p('Grid Garden','SmallRU'), p('28 из 28 уровней','SmallRU')],
               [p('Learn Git Branching: основы','SmallRU'), p('4 из 4 требуемых уроков','SmallRU')],
               [p('Learn Git Branching: удаленные репозитории','SmallRU'), p('16 из 16 уроков','SmallRU')]],
              colWidths=[110*mm,55*mm])
table.setStyle(TableStyle([('GRID',(0,0),(-1,-1),0.4,colors.HexColor('#a8a8a8')),
                          ('BACKGROUND',(0,0),(-1,0),colors.HexColor('#eeeeee')),
                          ('VALIGN',(0,0),(-1,-1),'TOP'),
                          ('LEFTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7)]))
story += [table, Spacer(1,8*mm),
          p('Решения всех 72 заданий сохранены в solutions.json, журнал принятых решений - в progress.json. Скриншоты и сценарий повторного прохождения приложены к отчету.', 'SmallRU'),
          PageBreak(), p('Flexbox Froggy', 'H2RU'),
          p('Пройдены 24 уровня: выравнивание по основной и поперечной осям, изменение направления, порядок отдельных элементов, перенос строк и распределение строк контейнера.')]
story += screenshot('froggy-complete.png', 'Рисунок 1 - итоговый экран Flexbox Froggy после 24 уровней.')
story += [p('Пример решения последнего уровня', 'H2RU'),
          code('flex-direction: column-reverse;\nflex-wrap: wrap-reverse;\nalign-content: space-between;\njustify-content: center;'),
          p('Свойства flex-direction и flex-wrap задают направление осей и переноса. justify-content выравнивает элементы вдоль основной оси, align-content распределяет строки вдоль поперечной оси.', 'SmallRU'),
          PageBreak(), p('Grid Garden', 'H2RU'),
          p('Пройдены 28 уровней: номера и отрицательные индексы линий, диапазоны и span, grid-area, порядок элементов, шаблоны колонок и строк, repeat(), единицы fr и комбинированные размеры.')]
story += screenshot('garden-complete.png', 'Рисунок 2 - итоговый экран Grid Garden после 28 уровней.')
story += [p('Пример решения последнего уровня', 'H2RU'),
          code('grid-template: 1fr 50px / 20% 1fr;'),
          p('Сокращение grid-template задает сначала строки, затем колонки. Последняя строка имеет высоту 50 px, первая занимает оставшуюся высоту; первая колонка занимает 20% ширины, вторая получает остаток.', 'SmallRU'),
          PageBreak(), p('Learn Git Branching: первые четыре урока', 'H2RU'),
          p('Выполнены «Знакомство с Git Commit», «Ветвление в Git», «Слияния веток в Git» и «Введение в rebase». Проверены создание коммитов и веток, переключение веток, merge и rebase.')]
story += screenshot('git-intro-complete.png', 'Рисунок 3 - четыре завершенных урока вводного раздела.')
story += [p('Пример последовательности для слияния веток', 'H2RU'),
          code('git switch -c bugFix\ngit commit\ngit switch main\ngit commit\ngit merge bugFix'),
          PageBreak(), p('Learn Git Branching: удаленные репозитории', 'H2RU'),
          p('Выполнены 8 базовых уроков: clone, удаленные ветки, fetch, pull, коллективная работа, push, расхождение истории и заблокированная ветка main.')]
story += screenshot('git-remote-complete.png', 'Рисунок 4 - все базовые уроки по удаленным репозиториям завершены.')
story += [p('Пример синхронизации расходящейся истории', 'H2RU'),
          code('git clone\ngit fakeTeamwork\ngit commit\ngit pull --rebase\ngit push'),
          p('git fakeTeamwork - учебная команда симулятора. В реальной работе изменения коллег появляются в удаленном репозитории после их push.', 'SmallRU'),
          PageBreak(), p('Learn Git Branching: сложные операции', 'H2RU'),
          p('Выполнены все 8 продвинутых уроков по удаленным репозиториям: публикация и слияние нескольких веток, tracking, аргументы push и fetch, пустой источник и аргументы pull.')]
story += screenshot('git-remote-advanced-complete.png', 'Рисунок 5 - продвинутые уроки по удаленным репозиториям завершены.')
story += [PageBreak(), p('Вывод', 'H1RU'),
          p('Выполнены 72 задания в трех тренажерах. Проверены способы размещения элементов средствами Flexbox и Grid, базовые операции с историей Git и синхронизация локального репозитория с удаленным. Сохраненные решения позволяют повторить прохождение и сопоставить команды с итоговыми графами и раскладками.'),
          p('Использованные материалы', 'H2RU'),
          p('Задание курса и шаблон отчета: подтвержденные материалы artifacts/frontend/2026-11-08. Учебные игры: <link href="https://flexboxfroggy.com/#ru" color="blue">flexboxfroggy.com</link>, <link href="https://cssgridgarden.com/#ru" color="blue">cssgridgarden.com</link>, <link href="https://learngitbranching.js.org/?locale=ru_RU" color="blue">learngitbranching.js.org</link>. Дата прохождения: 08.11.2026.', 'SmallRU')]

def footer(canvas, doc):
    if doc.page > 1:
        canvas.saveState()
        canvas.setFont('Times New Roman', 11)
        canvas.drawCentredString(A4[0]/2, 14*mm, str(doc.page))
        canvas.restoreState()

doc = SimpleDocTemplate(str(ROOT / 'Отчёт.pdf'), pagesize=A4, rightMargin=20*mm,
                        leftMargin=20*mm, topMargin=20*mm, bottomMargin=22*mm,
                        title='Домашняя работа №1. CSS Flexbox, CSS Grid и основы Git',
                        author='Меньшенин Евгений Андреевич',
                        subject='Фронт-энд разработка, K3441')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(ROOT / 'Отчёт.pdf')
