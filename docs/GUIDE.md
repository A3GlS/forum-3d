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

### O‘z xaritangizni yaratish

1. [Studio muharririni oching](https://xasan044.github.io/forum-3d/studio.html?event=meetup). **Yangi xarita** tugmasini bosing yoki namuna ustida ishlang.
2. Tadbir nomi, manzili va ID sini kiriting. Masalan, `maktab-forumi`. Qavatlarga nom bering, eni va uzunligini metrda ko‘rsating.
3. **Joylashuv** bo‘limida **+ Stend** yoki **+ Belgi** tugmasini bosing. Tanlangan obyektni ko‘chirish uchun rejadagi bo‘sh nuqtani bosing. Aniq joylashuv uchun X va Y qiymatlarini kiriting.
4. Belgining vazifasi, joyi va demo yo‘nalishida qatnashishini sozlang. Yangi rol, devor, stul yoki yurish yo‘nalishi kerak bo‘lsa, **JSON** bo‘limida [format bo‘yicha](FORMAT.md) kiriting va **Qo‘llash** tugmasini bosing.
5. **3D ko‘rish** bilan tekshiring. **Studio** tugmasi orqali qoralamaga qayting. Nusxani saqlash uchun **JSON yuklash** tugmasini bosing. Yopilgan oynadagi qoralama yo‘qolishi mumkin.
6. Faylni qayta ochish uchun **Import** tugmasini bosing. Boshqa odamlarga havola berish uchun JSON faylini [loyihangiz katalogiga qo‘shing](FORMAT.md#register-an-event). Qoralama havolasi faqat joriy oynada ishlaydi.

**2D** tugmasi yengil rejani ko‘rsatadi. Rol va qidiruv filtrlari har ikki ko‘rinishda ishlaydi. Surat, haqiqiy telefon raqami, Telegram tokeni yoki shaxsiy ma’lumotlarni umumiy xaritaga kiritmang.

<a id="ru"></a>
## По-русски

Нажмите **Demo**, чтобы пройти четыре остановки. Маршрут начинается на стойке регистрации A02, проходит через зал GOLD A07 и ведёт на второй этаж к сцене B01 и зоне кофе-брейка B05.

- **Keyingi joy** открывает следующую точку. **Yakunlash** возвращает общий вид этажа. Кнопка **✕** завершает просмотр в любой момент.
- Вращайте карту одним пальцем. Для изменения масштаба используйте два пальца или колесо мыши.
- На телефоне откройте **Jamoa ro‘yxati**. На компьютере список уже виден слева. Ищите по коду, роли или месту на выбранном этаже. Например, запрос **A09** на первом этаже покажет волонтёра у левой лестницы.
- Выберите одну или несколько ролей. Снимите последнюю выбранную роль, чтобы показать все. Смена этажа сбрасывает поиск и фильтры.
- Схема приблизительная. Перемещение меток задано заранее. Приложение не запрашивает координаты GPS или номер телефона.

### Своя карта в Studio

1. Откройте [Studio](https://xasan044.github.io/forum-3d/studio.html?event=meetup&lang=en). Выберите **New map** или измените пример. Укажите название, место, уникальный ID и размеры в метрах.
2. В разделе **Layout** добавьте стенд или маркер. Выберите объект и нажмите на свободное место на плане. Для точного размещения задайте X и Y.
3. Укажите роль, задачи и участие в маршруте. Стены, дополнительные роли и пути перемещения можно задать через вкладку **JSON**. Нажмите **Apply JSON**.
4. Нажмите **View in 3D**, проверьте маршрут и вернитесь через **Studio**. Нажмите **Download JSON**, чтобы сохранить копию. Черновик хранится в текущей вкладке.
5. Используйте **Import**, чтобы открыть файл. Для публикации [добавьте карту в каталог](FORMAT.md#register-an-event). Ссылка на черновик работает только в текущей вкладке.

### Troubleshooting

- If the browser lacks WebGL or cannot load Three.js, the 2D map is available at `?view=plan`. It shows the start of each path.
- If the event is missing, compare the URL, catalog ID, filename and ID inside the file. They are case-sensitive.
- If Studio reports a field error, inspect the named property. Array indices start at zero. For a moving marker, all waypoints must remain inside the floor after a move.
- If tab storage is unavailable, download your JSON, then import it in a browser with session storage enabled to preview it in 3D.
