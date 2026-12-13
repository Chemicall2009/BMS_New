# Итоговый отчёт технического аудита BoWSys v5.5.0
**Дата проверки:** 2026-12-13  
**Охват:** Backend (`udp_listener.py`, `shot_controller.py`, `camera_client.py`, `state_manager.py`, `game_rules.py`, `fastapi_app.py`) и Frontend (`TvPanel.tsx`, `EquipmentPanel.tsx`, `AndroidTVPanel.tsx`, `CameraCalibrationModal.tsx`, `MobileCalibrationModal.tsx`, `CameraBindingModal.tsx`, `CalibrationWizard.tsx`, `CameraLiveView.tsx`, `LaneTimingCardV3.tsx`, `FirmwarePanel.tsx`).

---

## 1. Статус критических компонентов

| Подсистема | Файл(ы) | Статус | Примечание |
| :--- | :--- | :--- | :--- |
| **Сборка UI и чанки** | `vite.config.ts`, `package.json` | ✅ OK | Версия `5.5.0`, `sourcemap: false`, чанки разделены (`vendor`, `vendor-motion`, `themes`). |
| **Приём UDP и анти-отскок** | `udp_listener.py`, `shot_controller.py` | ✅ OK | Защита от `BD2→BD1`, быстрого `BD1 < 3с`, `PIN_FLYOUT`, работа на 1 датчике (`SINGLE_BEAM_V2`). |
| **Распознавание кеглей (CV)** | `camera_client.py` | ✅ Исправлено | Добавлены `save_reference`, `get_reference_status` (`empty`/`full`), вычитание пустого фона `ref_empty` и сброс кэша. |
| **Калибровка камер (UI)** | `CameraCalibrationModal.tsx`, `MobileCalibrationModal.tsx`, `CameraBindingModal.tsx` | ✅ Исправлено | Добавлен возврат `ignore_pin_calibration`, быстрая расстановка 1→10 двойным кликом, безопасный тест детекции. |
| **Подсчёт очков и 10-й фрейм** | `state_manager.py`, `game_rules.py` | ✅ Исправлено | Корректный сброс `pinsetter_2nd` при страйке в 10-м фрейме, защита от `ball_in_frame > 3`. |
| **API и OTA-прошивка** | `fastapi_app.py`, `FirmwarePanel.tsx` | ✅ Исправлено | Удалён дубликат `/api/lanes/{id}/split`, исправлен доступ к `app.state.fw_mgr` для компиляции из исходников. |
| **ТВ-панель и Android TV** | `TvPanel.tsx`, `AndroidTVPanel.tsx`, `LaneTimingCardV3.tsx` | ✅ Исправлено | Устранён синтаксический баг `useState` в `LaneTimingCardV3.tsx`, исправлены классы `py-1.5` в `TvPanel.tsx`. |

---

## 2. Алгоритм определения стоящих кеглей (1-й и 2-й бросок)

### Базовый CV-пайплайн (`CameraClient._evaluate_classic_cv_rois`)
1. **Гомография:** Если задан файл `laneX_homography.npy`, кадр приводится к `1280×800` (`cv2.warpPerspective`).
2. **Маска белой кегли + вычитание фона:**
   - Выделяются пиксели по HSV/Gray с учётом профиля освещения (`day` или `uv`).
   - Если сохранён эталон пустого дека (`data/laneX_ref_empty.jpg`), вычисляется попиксельная разница `cv2.absdiff(gray, ref_gray)`, что отсекает блики лака и паразитную засветку.
   - Применяется `cv2.morphologyEx(..., cv2.MORPH_CLOSE)` с ядром `3×3`, чтобы красные полоски на горлышке не разрывали силуэт кегли.
3. **Поиск в ROI с компенсацией вибрации:** Проверяется центр зоны кегли (круг или овал) и 8 микросдвигов (`±3 px` по X, `±2 px` по Y).
4. **Адаптивные пороги:** Для дальних угловых кеглей (`4, 6, 7, 10`) порог `standing_threshold` снижается на `0.12` (минимум `0.42`).
5. **Резервный проход (`best-effort`):** При попадании кегли в серую зону (`uncertain`) делается повторный кадр через `120 мс`, и кегли с заполнением `>= max(0.38, standing_threshold - 0.14)` засчитываются как стоящие.

### Отличия 1-го и 2-го броска (`ShotController._handle_shot_now`)
* **1-й бросок (`ball_in_frame == 1`):**
  - В гибридном режиме (`hybridSnapshotEnabled: true`) снимок выполняется **до** команды `CYCLE` (пока грабли вверху).
  - Сбитые кегли: `knocked_down = max(0, 10 - len(standing_pins))`.
  - При `standing == 0` отправляется `STRIKE_PULSE` в окно `2500–3000 мс`; при `standing == 10` или падении только угловой `7`/`10` отправляется `MOD_1_2` (полуцикл без сброса стоящих кеглей).
* **2-й бросок (`ball_in_frame >= 2`):**
  - Повторный снимок `2ND-PIN-CHECK` отключён, чтобы камера не сфотографировала новую пирамиду, выставляемую машиной.
  - Если до 2-го броска числилось `< 10` кеглей, но камера после броска видит все `10` (`len(standing_pins) == 10`), срабатывает защита `_skip_pin_reset_2nd`: пинспоттер получает `MOD_1_2` вместо полного сброса.
  - Сбитые кегли: `knocked_down = min(len(prev_standing), max(0, len(prev_standing) - len(standing_pins)))`. При `standing == 0` и `knocked_down > 0` фиксируется **SPARE** (или **SPLIT_PICKUP**), а в 10-м фрейме после страйка — бонусный **STRIKE**.

---

## 3. Рекомендации по эксплуатации
1. **Калибровка Дорожки 4:** В `data/lane4_calibration.json` координаты пирамиды соответствуют шаблону по умолчанию (`[640, 720] ... [880, 600]`). Рекомендуется открыть «Калибровка камеры · Дорожка 04» и уточнить метки по живому кадру.
2. **Эталоны пустого дека:** После обновления снимите эталон «Пустой дек (0 кеглей)» для каждой из 4 дорожек — это активирует алгоритм вычитания фона в `CameraClient`.
3. **Пауза после удара (`postImpactMs`):** В `data/settings.json` сейчас установлено `1500 мс`. Если медленно падающие кегли иногда успевают упасть после снимка, увеличьте `postImpactMs` до `1800–2000 мс` (при включённом `hybridSnapshotEnabled: true` это не нарушит окно модификатора `2500 мс`).
