export function getEvaluateAppearanceTextPrompt(params: {
  face?: string | null;
  chest?: string | null;
  waist?: string | null;
  hips?: string | null;
  intimate?: string | null;
  vagina?: string | null;
  anus?: string | null;
  legs?: string | null;
  overall?: string | null;
  faceScore?: number | null;
  chestScore?: number | null;
  waistScore?: number | null;
  hipsScore?: number | null;
  vaginaScore?: number | null;
  anusScore?: number | null;
  legsScore?: number | null;
  attractiveness: number;
}) {
  const {
    face, chest, waist, hips, intimate, vagina, anus, legs, overall,
    faceScore, chestScore, waistScore, hipsScore, vaginaScore, anusScore, legsScore,
    attractiveness
  } = params;

  return `Проанализируй подробное текстовое описание внешности главного героя, а также оценки её отдельных частей (по шкале от 0 до 100) и заданный уровень общей привлекательности (${attractiveness} из 100). На основе этих данных рассчитай баллы вожделения (lust) от 0 до 100 для персонажей в формате JSON.

Текстовое описание и оценки:
- Лицо: ${face || "Не заполнено"} (Оценка: ${faceScore !== undefined && faceScore !== null ? faceScore : attractiveness}/100)
- Грудь: ${chest || "Не заполнено"} (Оценка: ${chestScore !== undefined && chestScore !== null ? chestScore : attractiveness}/100)
- Талия: ${waist || "Не заполнено"} (Оценка: ${waistScore !== undefined && waistScore !== null ? waistScore : attractiveness}/100)
- Бедра: ${hips || "Не заполнено"} (Оценка: ${hipsScore !== undefined && hipsScore !== null ? hipsScore : attractiveness}/100)
- Интимные зоны: ${intimate || "Не заполнено"}
- Вагина: ${vagina || "Не заполнено"} (Оценка: ${vaginaScore !== undefined && vaginaScore !== null ? vaginaScore : attractiveness}/100)
- Анус: ${anus || "Не заполнено"} (Оценка: ${anusScore !== undefined && anusScore !== null ? anusScore : attractiveness}/100)
- Ноги: ${legs || "Не заполнено"} (Оценка: ${legsScore !== undefined && legsScore !== null ? legsScore : attractiveness}/100)
- Общее описание тела: ${overall || "Не заполнено"}
- Рассчитанный уровень привлекательности ГГ: ${attractiveness}%

Правила расчета вожделения:
- Родственники мама 'mother' и дедушка 'grandfather' ВСЕГДА имеют строго 0 вожделения. Мужские родственники папа 'father' и брат 'brother' получают 0 вожделения по умолчанию, НО ЕСЛИ привлекательность главной героини высокая (80% и более), они втайне испытывают тайные греховные инцест-мысли и вожделение: брат 'brother' в районе 30-65, папа 'father' в районе 15-35. Иначе строго 0.
- Муж Макс ('max') имеет высокое базовое вожделение (примерно пропорционально привлекательности ГГ, например, от ${Math.round(attractiveness * 0.9)} до ${Math.round(Math.min(100, attractiveness * 1.1))}).
- Другие персонажи (Маша 'masha', Артём 'artem', Сергей 'colleague', дядя Толя 'neighbor', Семёныч 'semenych', Михалыч 'mihalych') получают оценку вожделения, которая должна быть строго масштабирована уровнем привлекательности главной героини (${attractiveness}%). Сделай так, чтобы при высоком барометре привлекательности их вожделение росло соответствующим образом.`;
}
