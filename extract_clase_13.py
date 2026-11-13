from pathlib import Path
from pptx import Presentation

pptx_path = Path(r"C:\Users\jonat\Downloads\clase 13.pptx")
output_dir = Path(r"C:\Users\jonat\clases")

if not pptx_path.exists():
    raise FileNotFoundError(f"No se encontró la presentación: {pptx_path}")

prs = Presentation(str(pptx_path))
slides = []

for i, slide in enumerate(prs.slides, start=1):
    text_parts = []
    for shape in slide.shapes:
        if hasattr(shape, "text"):
            txt = shape.text.strip()
            if txt:
                text_parts.append(txt)
    slide_text = "\n".join(text_parts)
    slides.append((i, slide_text))

# Guardar texto completo
text_path = output_dir / "clase_13_texto.txt"
with text_path.open("w", encoding="utf-8") as f:
    for i, text in slides:
        f.write(f"--- Diapositiva {i} ---\n{text}\n\n")

# Guardar formato Markdown para estudiar
md_path = output_dir / "clase_13_apuntes.md"
with md_path.open("w", encoding="utf-8") as f:
    f.write("# Clase 13\n\n")
    for i, text in slides:
        f.write(f"## Diapositiva {i}\n{text}\n\n")

# Resumen breve por diapositiva
print(f"Se procesaron {len(slides)} diapositivas.")
print(f"Texto guardado en: {text_path}")
print(f"Apuntes guardado en: {md_path}\n")

for i, text in slides[:10]:
    first_line = text.splitlines()[0] if text.splitlines() else text
    print(f"{i}. {first_line[:200]}")
