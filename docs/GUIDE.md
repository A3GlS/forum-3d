# Forum 3D · User guide

[Open the guided tour](https://xasan044.github.io/forum-3d/?demo=1) · [Main map](https://xasan044.github.io/forum-3d/) · [Project overview](../README.md)

<a id="uz"></a>
## O‘zbekcha

**Demo** tugmasi to‘rtta joyni ko‘rsatadi. Avval birinchi qavatdagi ro‘yxatga olish stoli (A02) va GOLD zali (A07), so‘ng ikkinchi qavatdagi sahna (B01) va kofe-breyk joyi (B05) ochiladi.

- Keyingi nuqtaga o‘tish uchun **Keyingi joy** tugmasini bosing. Oxirida **Yakunlash** tugmasi xaritani umumiy ko‘rinishga qaytaradi. Istalgan vaqtda **✕** bilan chiqing.
- Xaritani bir barmoq bilan aylantiring. Ikki barmoq bilan yaqinlashtiring yoki uzoqlashtiring. Kompyuterda sichqoncha va g‘ildirakchadan foydalaning.
- Telefonda **Jamoa ro‘yxati** tugmasini bosing. Kompyuterda ro‘yxat chap tomonda turadi. Kod, vazifa yoki joyni yozing. Masalan, birinchi qavatda **A09** deb yozsangiz, chap zinapoya yonidagi volontyor chiqadi.
- Bitta vazifani tanlash uchun uning nomini bosing. Boshqa vazifalarni ham qo‘sha olasiz. Oxirgi tanlangan vazifani yana bossangiz, barcha vazifalar ko‘rinadi.
- Boshqa qavatga o‘tganda qidiruv va filtrlar tozalanadi. Joylashuvlar taxminiy. Belgilar oldindan berilgan yo‘nalishlarda harakatlanadi. Demo telefon raqamini yoki GPS joylashuvingizni so‘ramaydi.

<a id="ru"></a>
## По-русски

Нажмите **Demo**, чтобы пройти четыре остановки. Маршрут начинается на стойке регистрации A02, проходит через зал GOLD A07 и ведёт на второй этаж к сцене B01 и зоне кофе-брейка B05.

- **Keyingi joy** открывает следующую точку. **Yakunlash** возвращает общий вид этажа. Кнопка **✕** завершает просмотр в любой момент.
- Вращайте карту одним пальцем. Для изменения масштаба используйте два пальца или колесо мыши.
- На телефоне откройте **Jamoa ro‘yxati**. На компьютере список уже виден слева. Ищите по коду, роли или месту на выбранном этаже. Например, запрос **A09** на первом этаже покажет волонтёра у левой лестницы.
- Выберите одну или несколько ролей. Снимите последнюю выбранную роль, чтобы показать все. Смена этажа сбрасывает поиск и фильтры.
- Схема приблизительная. Перемещение меток задано заранее. Приложение не запрашивает координаты GPS или номер телефона.

## Customize the demo

Open [index.html](../index.html). The data comes before the scene setup. Keep names, contact details and credentials out of the public repository.

| Setting | What to edit |
| --- | --- |
| `ROLES` | Label, color and icon for each role key. |
| `STAFF` | Each entry has a unique code `n`, role key `r`, floor `f`, location `loc`, coordinates `path` and task list `d`. Use `f1` or `f2`. |
| `P1`, `P2` | Convert coordinates from each plan to world coordinates. A single point keeps a marker still. Multiple points form a return path. |
| `STANDS1`, `STANDS2` | Stand labels, positions, sizes and rotations. Keep the plan and floor geometry aligned. |
| `tour` | Ordered list of existing staff codes. The URL parameter `?demo=1` starts at the first code. |

For example, add this object to the `STAFF` array to place an extra volunteer on floor 1. Keep a comma between array entries.

```js
{
  n: 'A11', r: 'vol', f: 'f1',
  loc: '1-qavat · Asosiy foye',
  path: [[1000, 1100]],
  d: ['Mehmonlarga yo‘l ko‘rsatadi']
}
```

If changing the data permanently, update the counts in the README. To launch from an existing Telegram bot, point its Mini App at the HTTPS deployment. The map also works directly in the browser.

## Check a change

1. Serve the project over HTTP as shown in the [README](../README.md). Open the root URL and confirm there are ten entries on floor 1 and seven on floor 2 with the default data.
2. On the first floor, search for `ro'yxat` and `ro‘yxat`. Both should return A02 and A03. Clear the input, choose a role and verify that hidden markers cannot be selected.
3. Run the tour at phone and desktop widths. Verify A02 → A07 → B01 → B05 and close it with **Yakunlash**. Press Escape on a keyboard to leave early.
4. Inspect the page for contact links and real names before sharing. Confirm the browser does not prompt for location.
5. If the map fails to appear, check WebGL support and connectivity to jsDelivr. Try a current browser and use **Qayta yuklash** to reload.
