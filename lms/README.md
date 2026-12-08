# LGAP LMS

Static learning site for the **Licenciatura en Gestión y Administración de PyME**
(UnADM / SEP): 46 subjects, 184 units and 736 activities, generated from the
official study plan and the didactic guide.

## Publish

The site is plain HTML/CSS/JS with no build step. Enable GitHub Pages for this
repository (branch `main`, folder `/lms`), or open `lms/index.html` locally.

## Contents

- `data/subjects.json` — full plan: competencies, units, topics, homework,
  rubrics, format, bibliography and nomenclature.
- `data/exercises.json` — summary of detected exercise/problem pages per book.
- `data/solutions.json` — solved pages index (grows over time).
- `data/research.json` — solved problems tagged by quant concept.
- `subjects/<key>.md` — human-readable subject plan and homework.

Generated locally with the `lgap` pipeline (Ollama, no cloud API).
